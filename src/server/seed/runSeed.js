import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function run() {
  const force = process.argv.includes('--force');
  await connectDB({ autoSeed: false });
  const result = await seedDatabase({ force });
  console.log('[SEED] Done:', result);
  await disconnectDB();
}

run().catch((err) => {
  console.error('[SEED] Error:', err);
  process.exit(1);
});
