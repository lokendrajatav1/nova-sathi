const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const redis = require("../config/redis");

let io; // Static reference for manual emissions

/**
 * Cosmic Socket Gateway - Synchronizing Expert Rituals & Seeker Whispers
 */
function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "*",
      methods: ["GET", "POST"],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Authentication Middleware: Verifying souls before they enter the sanctuary
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({ where: { id: decoded.id } });
      if (!user) return next(new Error("Spirit not found"));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Forbidden: Token expired or invalid"));
    }
  });

  io.on("connection", async (socket) => {
    console.log(`🔌 [SOCKET] Spirit connected: ${socket.id} (User: ${socket.user.id})`);
    
    // Track connection for fast lookup and presence
    await redis.setex(`socket:${socket.user.id}`, 3600, socket.id);

    // --- ROOM MANAGEMENT RITUALS ---
    socket.on('join_chat', async ({ sessionId }) => {
      console.log(`📡 [SOCKET] Join request for session: ${sessionId}`);
      const session = await prisma.chatSession.findUnique({ 
        where: { id: sessionId },
        include: { user: true, expert: true, counselor: true }
      });
      
      if (!session) return socket.emit('error', { message: 'Session not found' });
      if (session.status === 'COMPLETED' || session.status === 'TERMINATED') {
        return socket.emit('error', { message: 'Session already ended' });
      }

      await socket.join(sessionId);

      const sockets = await io.in(sessionId).fetchSockets();
      const roomSize = sockets.length;
      
      console.log(`👥 [SOCKET] User ${socket.user.id} joined room ${sessionId}. Size: ${roomSize}`);

      // Auto-start session if both are present
      if (roomSize >= 2) {
        if (session.status === 'WAITING') {
          console.log(`✨ [SOCKET] Session ${sessionId} starting...`);
          await prisma.chatSession.update({
            where: { id: sessionId },
            data: { status: 'ACTIVE', startedAt: new Date() },
          });
        }
        
        let timerSeconds = 0;
        const now = new Date();
        const started = session.startedAt || now;
        const elapsed = Math.floor((now - new Date(started)) / 1000);

        if (session.isFreeSession) {
            timerSeconds = Math.max(0, 600 - elapsed); // 10 mins
        } else {
            const wallet = await prisma.wallet.findUnique({ where: { userId: session.userId } });
            const price = session.pricePerMinute || 10;
            const totalAvailableSeconds = Math.floor((wallet?.balance || 0) / price * 60);
            timerSeconds = Math.max(0, totalAvailableSeconds - elapsed);
        }

        io.to(sessionId).emit('session_started', { 
            sessionId,
            status: 'ACTIVE',
            isFreeSession: session.isFreeSession,
            isAnonymous: session.isAnonymous,
            timerSeconds
        });
      } else {
        socket.emit('session_waiting', { message: 'Waiting for partner to join...' });
      }
    });

    socket.on('join_portal', (portalId) => {
      console.log(`🏢 [SOCKET] Portal Joined: portal:${portalId}`);
      socket.join(`portal:${portalId}`);
    });

    // --- MESSAGING RITUALS ---
    socket.on('send_message', async (data) => {
      const { sessionId, content, messageType = 'TEXT', tempId } = data;
      
      const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
      if (!session || (session.status !== 'ACTIVE' && session.status !== 'WAITING')) {
          return socket.emit('error', { message: 'Session not available for messaging' });
      }

      const message = await prisma.chatMessage.create({
        data: {
          sessionId,
          senderId: socket.user.id,
          content,
          messageType,
        },
        include: { sender: { select: { name: true, avatar: true, role: true } } }
      });

      const broadcastData = {
        id: message.id,
        sessionId,
        senderId: socket.user.id,
        content,
        messageType,
        tempId,
        createdAt: message.createdAt,
        sender: (session.isAnonymous && message.sender.role === 'USER') 
                ? { name: 'Anonymous Soul', avatar: null, role: 'USER' }
                : message.sender
      };

      io.to(sessionId).emit('new_message', broadcastData);
    });

    // --- CALLING RITUALS (VOICE/VIDEO) ---
    socket.on('call_initiate', async ({ sessionId, type }) => {
      console.log(`📞 [CALL] ${socket.user.id} initiating ${type} call in ${sessionId}`);
      
      try {
        // Update session type in DB
        const sessionType = type === 'video' ? 'VIDEO' : 'CALL';
        await prisma.chatSession.update({
          where: { id: sessionId },
          data: { type: sessionType }
        });

        socket.to(sessionId).emit('incoming_call', { 
          sessionId, 
          callerId: socket.user.id, 
          callerName: socket.user.name,
          type 
        });
      } catch (err) {
        console.error("🌌 [CALL_INITIATE_ERROR]", err);
      }
    });

    socket.on('call_response', ({ sessionId, accepted, signal }) => {
      console.log(`📞 [CALL] Response in ${sessionId}: ${accepted ? 'Accepted' : 'Rejected'}`);
      socket.to(sessionId).emit('call_answered', { 
        sessionId, 
        accepted, 
        signal, 
        responderId: socket.user.id 
      });
    });

    socket.on('webrtc_signal', ({ sessionId, signal }) => {
      // Forward signals to other party in room
      socket.to(sessionId).emit('webrtc_signal', { signal, from: socket.user.id });
    });

    socket.on('call_end', ({ sessionId }) => {
       io.to(sessionId).emit('call_terminated', { sessionId, by: socket.user.id });
    });

    // --- PER-MINUTE BILLING & TIMEOUT HEARTBEAT ---
    if (!global.billingInterval) {
        global.billingInterval = setInterval(async () => {
            try {
                const activeSessions = await prisma.chatSession.findMany({
                    where: { status: 'ACTIVE' },
                    include: { user: { include: { wallet: true } } }
                });

                for (const sess of activeSessions) {
                    const now = new Date();
                    const started = sess.startedAt || sess.createdAt;
                    const elapsedMs = now - new Date(started);

                    if (sess.isFreeSession) {
                        const limitS = 600;
                        const remainingS = Math.floor(limitS - (elapsedMs / 1000));

                        if (remainingS <= 0) {
                            await prisma.chatSession.update({
                                where: { id: sess.id },
                                data: { status: 'TERMINATED', endedAt: now }
                            });
                            io.to(sess.id).emit('force_disconnect', { reason: 'timeout', message: 'Free session limit reached.' });
                        } else if (remainingS % 60 === 0) {
                            io.to(sess.id).emit('balance_update', { timeLeftSeconds: remainingS });
                        }
                    } else {
                        const lastBilled = sess.lastBilledAt || started;
                        const secondsSinceLastBill = (now - new Date(lastBilled)) / 1000;

                        if (secondsSinceLastBill >= 60) {
                            const price = sess.pricePerMinute || 10;
                            const wallet = sess.user.wallet;

                            if (!wallet || wallet.balance < price) {
                                await prisma.chatSession.update({
                                    where: { id: sess.id },
                                    data: { status: 'TERMINATED', endedAt: now }
                                });
                                io.to(sess.id).emit('force_disconnect', { reason: 'balance_exhausted', message: 'Wallet balance exhausted.' });
                            } else {
                                await prisma.wallet.update({
                                    where: { id: wallet.id },
                                    data: { balance: { decrement: price }, totalSpent: { increment: price } }
                                });
                                await prisma.chatSession.update({
                                    where: { id: sess.id },
                                    data: { lastBilledAt: now, totalAmount: { increment: price }, totalMinutes: { increment: 1 } }
                                });
                                
                                const newBalance = wallet.balance - price;
                                io.to(sess.id).emit('balance_update', { 
                                    newBalance,
                                    timeLeftSeconds: Math.floor(newBalance / price * 60)
                                });
                            }
                        }
                    }
                }
            } catch (err) {
                console.error("🔥 [HEARTBEAT_ERROR]:", err);
            }
        }, 15000);
    }

    // --- STANDARD UTILITY RITUALS ---
    socket.on('edit_message', async (data) => {
      const { messageId, newContent } = data;
      const msg = await prisma.chatMessage.findUnique({ where: { id: messageId } });
      if (!msg || msg.senderId !== socket.user.id) return;
      
      const elapsed = new Date() - new Date(msg.createdAt);
      if (elapsed > 5 * 60 * 1000) return socket.emit('error', { message: 'Edit window expired (5 mins)' });

      const updated = await prisma.chatMessage.update({
        where: { id: messageId },
        data: { content: newContent, isEdited: true },
      });
      io.to(msg.sessionId).emit('message_edited', {
        id: messageId,
        content: newContent,
        isEdited: true
      });
    });

    socket.on('typing', ({ sessionId }) => socket.to(sessionId).emit('partner_typing'));
    socket.on('stop_typing', ({ sessionId }) => socket.to(sessionId).emit('partner_stop_typing'));

    socket.on('mark_read', async ({ sessionId }) => {
      await prisma.chatMessage.updateMany({
        where: { sessionId, senderId: { not: socket.user.id }, isRead: false },
        data: { isRead: true }
      });
      socket.to(sessionId).emit('messages_read');
    });

    // --- MANUAL SESSION TERMINATION ---
    socket.on('end_session', async ({ sessionId }) => {
        console.log(`🔚 [SESSION_END] Manual termination requested for: ${sessionId}`);
        const now = new Date();
        await prisma.chatSession.update({
            where: { id: sessionId },
            data: { status: 'TERMINATED', endedAt: now }
        });
        io.to(sessionId).emit('session_ended', { 
            sessionId, 
            status: 'TERMINATED', 
            endedAt: now,
            message: 'Ritual has been concluded by the partner.'
        });
    });

    socket.on("disconnect", async () => {
      console.log(`🌑 [SOCKET] Spirit disconnected: ${socket.id} (User: ${socket.user.id})`);
      // NOTE: We no longer terminate sessions on disconnect to allow for page reloads.
      // Sessions will only end via:
      // 1. Manual 'end_session' event
      // 2. Billing heartbeat (wallet exhausted)
      // 3. Free time expiry
      await redis.del(`socket:${socket.user.id}`);
    });
  });

  return io;
}

const getIO = () => {
  if (!io) throw new Error("Socket not initialized");
  return io;
};

module.exports = { initializeSocket, getIO };
