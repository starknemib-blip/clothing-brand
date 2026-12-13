import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

const globalForDb = globalThis;

if (!globalForDb.__mahyamDb) {
  globalForDb.__mahyamDb = {
    conn: null,
    promise: null,
    memoryServer: null,
    seeded: false,
    mode: null,
  };
}

const cache = globalForDb.__mahyamDb;

async function startMemoryMongo() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  if (cache.memoryServer) {
    try {
      const existingUri = cache.memoryServer.getUri();
      if (existingUri) return existingUri;
    } catch {
      cache.memoryServer = null;
    }
  }

  // Store local dev MongoDB data inside the workspace drive (avoids full C:\Temp drives on Windows)
  const primaryDbPath = path.join(process.cwd(), '.mongo-data', 'primary');
  fs.mkdirSync(primaryDbPath, { recursive: true });

  try {
    const server = await MongoMemoryServer.create({
      instance: {
        dbPath: primaryDbPath,
        storageEngine: 'wiredTiger',
      },
    });
    cache.memoryServer = server;
    return server.getUri();
  } catch (err) {
    if (!String(err?.message || '').includes('DBPathInUse')) {
      throw err;
    }
    const ephemeralPath = path.join(process.cwd(), '.mongo-data', `session-${process.pid}-${Date.now()}`);
    fs.mkdirSync(ephemeralPath, { recursive: true });
    const server = await MongoMemoryServer.create({
      instance: {
        dbPath: ephemeralPath,
        storageEngine: 'wiredTiger',
      },
    });
    cache.memoryServer = server;
    return server.getUri();
  }
}

export async function connectDB({ autoSeed = true } = {}) {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return { mode: cache.mode };
  }

  if (cache.promise) {
    try {
      const res = await cache.promise;
      if (mongoose.connection.readyState === 1) {
        return res;
      }
      cache.promise = null;
    } catch {
      cache.promise = null;
      cache.conn = null;
    }
  }

  cache.promise = (async () => {
    try {
      const uri = process.env.MONGODB_URI;
      const allowFallback =
        process.env.USE_MEMORY_DB_FALLBACK === 'true' ||
        (!uri && process.env.NODE_ENV !== 'production');

      if (uri) {
        try {
          const conn = await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 3500,
          });
          cache.mode = 'mongodb';
          cache.conn = conn;
          return { mode: 'mongodb', uri };
        } catch (err) {
          if (!allowFallback) {
            throw err;
          }
          console.warn(
            `[DB] Primary MongoDB unavailable (${err.message}). Booting local in-memory MongoDB...`
          );
        }
      }

      if (allowFallback) {
        const memUri = await startMemoryMongo();
        const conn = await mongoose.connect(memUri);
        cache.mode = 'memory';
        cache.conn = conn;
        return { mode: 'memory', uri: memUri };
      }

      throw new Error('MONGODB_URI is required when USE_MEMORY_DB_FALLBACK is not enabled.');
    } catch (err) {
      cache.promise = null;
      cache.conn = null;
      throw err;
    }
  })();

  const result = await cache.promise;

  if (autoSeed && !cache.seeded && process.env.AUTO_SEED_IF_EMPTY !== 'false') {
    cache.seeded = true;
    try {
      const { seedIfEmpty } = await import('../seed/seedData.js');
      await seedIfEmpty();
    } catch (err) {
      cache.seeded = false;
      console.error('[DB] Auto-seed error:', err.message);
    }
  }

  return result;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  cache.conn = null;
  cache.promise = null;
  cache.mode = null;
  cache.seeded = false;
  if (cache.memoryServer) {
    await cache.memoryServer.stop();
    cache.memoryServer = null;
  }
}
