const prisma = require('../../config/prisma');
const catchAsync = require('../../utils/catchAsync');
const AppError = require('../../utils/AppError');
const ApiResponse = require('../../utils/ApiResponse');

/**
 * Start a chat session with an expert (paid)
 */
exports.startSession = catchAsync(async (req, res, next) => {
  const { expertId, type = 'CHAT', intakeData } = req.body;

  const expert = await prisma.expert.findUnique({
    where: { id: expertId },
    include: { user: { select: { name: true, avatar: true } } },
  });

  if (!expert || expert.status !== 'APPROVED') {
    return next(new AppError('Expert not available', 404));
  }
  if (!expert.isOnline) {
    return next(new AppError('Expert is currently offline. Please try later.', 503));
  }

  // Check wallet balance (need at least 2 minutes worth)
  const wallet = await prisma.wallet.findUnique({ where: { userId: req.user.id } });
  const minBalance = expert.pricePerMinute * 2;

  // Check if user has signup bonus minutes remaining
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const eligibleForFreeSession = !user.signupBonusUsed; 

  if (!eligibleForFreeSession && (!wallet || wallet.balance < minBalance)) {
    return next(new AppError(`Low balance! You need at least ₹${minBalance} to start. Please recharge.`, 402));
  }

  if (eligibleForFreeSession) {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { signupBonusUsed: true },
    });
  }

  const session = await prisma.chatSession.create({
    data: {
      userId: req.user.id,
      expertId,
      type: type.toUpperCase(),
      status: 'WAITING',
      pricePerMinute: expert.pricePerMinute,
      isFreeSession: eligibleForFreeSession,
      intakeData: intakeData || null,
    },
    include: {
      expert: { include: { user: { select: { name: true, avatar: true, phone: true } } } },
      user: { select: { name: true, avatar: true, phone: true } }
    },
  });

  // Notify Expert in real-time
  try {
    const { getIO } = require('../../socket');
    const io = getIO();
    io.to(`portal:${expertId}`).emit('new_ritual_request', { session });
  } catch (err) {
    console.error('⚠️ [SOCKET] Failed to notify expert:', err.message);
  }

  res.status(201).json(new ApiResponse(201, {
    session,
    pricePerMinute: expert.pricePerMinute,
    walletBalance: wallet?.balance || 0,
  }, 'Session created. Waiting for expert to accept.'));
});

/**
 * Get active session details
 */
exports.getSession = catchAsync(async (req, res, next) => {
  const session = await prisma.chatSession.findUnique({
    where: { id: req.params.sessionId },
    include: {
      user: { select: { name: true, avatar: true, phone: true } },
      expert: { include: { user: { select: { name: true, avatar: true, phone: true } } } },
      counselor: { include: { user: { select: { name: true, avatar: true, phone: true } } } },
      messages: { 
        where: { NOT: { hiddenForId: { has: req.user.id } } },
        orderBy: { createdAt: 'asc' } 
      },
    },
  });

  if (!session) return next(new AppError('Session not found', 404));

  // Restrict access if locked and not the owner or admin
  if (session.isLocked && session.userId !== req.user.id && req.user.role !== 'ADMIN') {
    return next(new AppError('This session is locked. Unlock to view.', 403));
  }

  // Fetch wallet for seeker to show timer
  let walletBalance = null;
  if (req.user.id === session.userId) {
    const wallet = await prisma.wallet.findUnique({ where: { userId: session.userId } });
    walletBalance = wallet?.balance || 0;
  }

  res.status(200).json(new ApiResponse(200, { ...session, walletBalance }));
});

/**
 * End a session (called by either party or by auto-timer)
 */
exports.endSession = catchAsync(async (req, res, next) => {
  const { sessionId } = req.params;

  const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  if (!session) return next(new AppError('Session not found', 404));
  if (session.status === 'COMPLETED' || session.status === 'TERMINATED') {
    return res.status(200).json(new ApiResponse(200, session, 'Session already ended'));
  }

  const endedAt = new Date();
  const startedAt = session.startedAt || session.createdAt;
  const durationMs = endedAt - new Date(startedAt);
  const totalMinutes = Math.ceil(durationMs / 60000);
  const totalAmount = session.isFreeSession ? 0 : totalMinutes * session.pricePerMinute;

  // Update session
  const updatedSession = await prisma.chatSession.update({
    where: { id: sessionId },
    data: {
      status: 'COMPLETED',
      endedAt,
      totalMinutes,
      totalAmount,
    },
  });

  // Deduct from wallet if paid session
  if (!session.isFreeSession && totalAmount > 0) {
    const wallet = await prisma.wallet.findUnique({ where: { userId: session.userId } });
    if (wallet) {
      await prisma.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { decrement: totalAmount },
          totalSpent: { increment: totalAmount },
        },
      });

      await prisma.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: totalAmount,
          type: 'DEDUCTION',
          status: 'COMPLETED',
          description: `Chat session (${totalMinutes} mins) with expert`,
          chatSessionId: sessionId,
        },
      });
    }

    // Credit expert earnings
    if (session.expertId) {
      await prisma.expert.update({
        where: { id: session.expertId },
        data: {
          totalEarnings: { increment: totalAmount },
          totalSessions: { increment: 1 },
          totalMinutes: { increment: totalMinutes },
        },
      });
    }
  }

  // Update free minutes used if SOS session
  if (session.isFreeSession) {
    await prisma.user.update({
      where: { id: session.userId },
      data: { freeMinutesUsed: { increment: totalMinutes } },
    });

    if (session.counselorId) {
      await prisma.counselor.update({
        where: { id: session.counselorId },
        data: {
          totalSessions: { increment: 1 },
          totalMinutes: { increment: totalMinutes },
        },
      });
    }
  }

  res.status(200).json(new ApiResponse(200, updatedSession, 'Session ended'));
});

/**
 * Get messages for a session
 */
exports.getMessages = catchAsync(async (req, res, next) => {
  const { sessionId } = req.params;

  const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  if (!session) return next(new AppError('Session not found', 404));

  // Check access
  if (session.userId !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'EXPERT') {
    return next(new AppError('Unauthorized', 403));
  }

  if (session.isLocked && session.userId === req.user.id) {
    return res.status(200).json(new ApiResponse(200, {
      messages: [],
      isLocked: true,
      unlockMessage: 'Unlock this session to view your conversation history.',
    }));
  }

  const messages = await prisma.chatMessage.findMany({
    where: { 
      sessionId,
      NOT: { hiddenForId: { has: req.user.id } }
    },
    orderBy: { createdAt: 'asc' },
    include: { sender: { select: { name: true, avatar: true, role: true } } },
  });

  const processedMessages = messages.map(msg => {
    if (session.isAnonymous && msg.sender.role === 'USER' && req.user.id !== msg.senderId && req.user.role !== 'ADMIN') {
      return {
        ...msg,
        sender: { ...msg.sender, name: 'Anonymous Soul', avatar: null }
      };
    }
    return msg;
  });

  res.status(200).json(new ApiResponse(200, { messages: processedMessages, isLocked: false }));
});
/**
 * Get all user sessions for history
 */
exports.getUserSessions = catchAsync(async (req, res) => {
  const sessions = await prisma.chatSession.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      expert: { include: { user: { select: { name: true, avatar: true } } } },
      counselor: { include: { user: { select: { name: true, avatar: true } } } },
      messages: { 
        where: { NOT: { hiddenForId: { has: req.user.id } } },
        orderBy: { createdAt: 'asc' } 
      },
    },
  });
  res.status(200).json(new ApiResponse(200, sessions));
});
/**
 * Admin: Get all sessions across the platform (Live management)
 */
exports.getAllSessions = catchAsync(async (req, res) => {
  const sessions = await prisma.chatSession.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 100, // manageable limit for monitoring
    include: {
      user: { select: { name: true, avatar: true, phone: true } },
      expert: { include: { user: { select: { name: true, avatar: true, phone: true } } } },
      counselor: { include: { user: { select: { name: true, avatar: true, phone: true } } } },
      messages: { 
        orderBy: { createdAt: 'asc' },
        take: 50
      },
    },
  });
  res.status(200).json(new ApiResponse(200, sessions));
});

/**
 * Upload chat image to sanctuary persistent storage
 */
exports.uploadChatImage = catchAsync(async (req, res, next) => {
  console.log(`🌌 [CHAT_UPLOAD] Ritual initiated by user ${req.user.id}`);
  
  if (!req.file) {
    console.error(`❌ [CHAT_UPLOAD] No file found in request from user ${req.user.id}`);
    return next(new AppError('No image provided in the ritual.', 400));
  }

  console.log(`✅ [CHAT_UPLOAD] Image materialized: ${req.file.path}`);
  res.status(200).json(new ApiResponse(200, {
    url: req.file.path,
    public_id: req.file.filename
  }, 'Image materialized in the cosmos.'));
});

/**
 * Clear Sanctuary - Hidden Whispers Ritual
 */
exports.clearChat = catchAsync(async (req, res, next) => {
  const { sessionId } = req.params;
  const userId = req.user.id;

  // We use a raw query because updateMany doesn't support pushing to arrays in Prisma yet
  // This ensures the current user's ID is added to hiddenForId if not already present
  await prisma.$executeRaw`
    UPDATE "ChatMessage" 
    SET "hiddenForId" = array_append("hiddenForId", ${userId}) 
    WHERE "sessionId" = ${sessionId} 
    AND NOT (${userId} = ANY("hiddenForId"))
  `;

  res.status(200).json(new ApiResponse(200, null, 'The sanctuary has been cleansed.'));
});

/**
 * Toggle Anonymous Mode for Session
 */
exports.updatePrivacy = catchAsync(async (req, res, next) => {
  const { sessionId } = req.params;
  const { isAnonymous } = req.body;

  const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  if (!session) return next(new AppError('Session not found', 404));
  if (session.userId !== req.user.id) return next(new AppError('Unauthorized', 403));

  const updatedSession = await prisma.chatSession.update({
    where: { id: sessionId },
    data: { isAnonymous },
  });

  res.status(200).json(new ApiResponse(200, updatedSession, `Anonymous mode ${isAnonymous ? 'enabled' : 'disabled'}`));
});
