'use client';

import { io } from 'socket.io-client';

let socketInstance = null;
let socketUnavailable = false;

export function getRealtimeSocket() {
  if (typeof window === 'undefined' || socketUnavailable) return null;

  if (!socketInstance) {
    const baseUrl = process.env.NEXT_PUBLIC_SOCKET_URL || window.location.origin;
    socketInstance = io(baseUrl, {
      path: '/api/socket',
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 1500,
      timeout: 5000,
      autoConnect: true,
    });

    let failedAttempts = 0;
    socketInstance.on('connect', () => {
      failedAttempts = 0;
    });
    socketInstance.on('connect_error', () => {
      failedAttempts += 1;
      if (failedAttempts >= 3) {
        // Serverless host (e.g. Vercel) without persistent Socket.IO server:
        // gracefully fall back to fast HTTP polling without spamming errors.
        socketUnavailable = true;
        socketInstance.disconnect();
      }
    });
  }

  return socketInstance;
}

export function isSocketLive() {
  return Boolean(socketInstance && socketInstance.connected);
}
