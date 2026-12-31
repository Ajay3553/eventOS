import {Server} from 'socket.io';

let ioInstance = null;
let leaderboardIOInstance = null;

/**
 * Initialize Socket.io server and bind event handlers
 * @param {Object} server - HTTP Server instance
 * @param {Object} app - Express application instance
 * @returns {Object} Socket.IO instance and namespaces
 */
const initializeSocket = (server, app) => {
  const io = new Server(server, {
    cors: {
      origin: [
        process.env.CLIENT_URL,
        'http://localhost:5173',
        'http://localhost:3000',
      ].filter(Boolean),
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  ioInstance = io;

  // Root namespace for announcements and general notifications
  io.on('connection', (socket) => {
    console.log(`🔌 [Socket.io] Client connected to root: ${socket.id}`);

    // Join event-specific room
    socket.on('joinEvent', (eventId) => {
      socket.join(`event-${eventId}`);
      console.log(`Socket ${socket.id} joined room: event-${eventId}`);
    });

    // Leave event-specific room
    socket.on('leaveEvent', (eventId) => {
      socket.leave(`event-${eventId}`);
      console.log(`Socket ${socket.id} left room: event-${eventId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 [Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  // Dedicated namespace for leaderboard updates
  const leaderboardIO = io.of('/leaderboard');
  leaderboardIOInstance = leaderboardIO;

  leaderboardIO.use((socket, next) => {
    // Allows handshake token validation
    next();
  });

  leaderboardIO.on('connection', (socket) => {
    socket.on('join-event', (eventId) => {
      socket.join(`event-${eventId}`);
    });

    socket.on('leave-event', (eventId) => {
      socket.leave(`event-${eventId}`);
    });

    socket.on('disconnect', () => {
      // Disconnected from leaderboard
    });
  });

  app.locals.io = io;
  app.locals.leaderboardIO = leaderboardIO;
  return { io, leaderboardIO };
};

const getIO = () => ioInstance;
const getLeaderboardIO = () => leaderboardIOInstance;

export {
  initializeSocket,
  getIO,
  getLeaderboardIO
};
