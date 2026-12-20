import http from 'http';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT) || 5173;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    handle(req, res);
  });

  const io = new SocketIOServer(server, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH'],
    },
    transports: ['websocket', 'polling'],
  });

  globalThis.__mahyamIo = io;

  io.on('connection', (socket) => {
    socket.on('join:order', (orderNumber) => {
      if (!orderNumber) return;
      const room = `order:${String(orderNumber).trim().toUpperCase()}`;
      socket.join(room);
      socket.emit('order:joined', { room });
    });

    socket.on('leave:order', (orderNumber) => {
      if (!orderNumber) return;
      const room = `order:${String(orderNumber).trim().toUpperCase()}`;
      socket.leave(room);
    });

    socket.on('join:user', (userId) => {
      if (!userId) return;
      socket.join(`user:${String(userId)}`);
    });

    socket.on('leave:user', (userId) => {
      if (!userId) return;
      socket.leave(`user:${String(userId)}`);
    });

    socket.on('ping:realtime', () => {
      socket.emit('pong:realtime', { timestamp: Date.now() });
    });
  });

  server.listen(port, hostname, () => {
    console.log(`[MAHYAM] Next.js + Socket.IO server ready on http://localhost:${port}`);
  });
});
