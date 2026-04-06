const prisma = require('../../config/prisma');
const catchAsync = require('../../utils/catchAsync');
const ApiResponse = require('../../utils/ApiResponse');
const AppError = require('../../utils/AppError');

/**
 * Get dashboard overview stats
 */
exports.getOverview = catchAsync(async (req, res) => {
  const [users, experts, totalRevenue, activeSessions] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.expert.count({ where: { status: 'APPROVED' } }),
    prisma.walletTransaction.aggregate({
      where: { type: 'DEDUCTION', status: 'COMPLETED' },
      _sum: { amount: true },
    }),
    prisma.chatSession.count({ where: { status: 'ACTIVE' } }),
  ]);

  res.status(200).json(new ApiResponse(200, {
    totalUsers: users,
    activeExperts: experts,
    revenue: totalRevenue._sum.amount || 0,
    liveChats: activeSessions,
  }));
});

/**
 * Expert Approval handling
 */
exports.getPendingExperts = catchAsync(async (req, res) => {
  const experts = await prisma.expert.findMany({
    where: { status: 'PENDING' },
    include: {
      user: { select: { name: true, phone: true, email: true } },
      documents: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.status(200).json(new ApiResponse(200, experts));
});

exports.approveExpert = catchAsync(async (req, res, next) => {
  const { expertId } = req.params;
  const { commissionPercent } = req.body;

  const expert = await prisma.expert.update({
    where: { id: expertId },
    data: {
      status: 'APPROVED',
      commissionPercent: commissionPercent ? parseFloat(commissionPercent) : null,
    },
    include: { user: { select: { phone: true } } },
  });

  // Notify expert
  await prisma.notification.create({
    data: {
      userId: expert.userId,
      title: '✅ Application Approved',
      message: 'Your expert profile has been approved! You can now start taking sessions.',
      type: 'GENERAL',
    },
  });

  res.status(200).json(new ApiResponse(200, expert, 'Expert approved successfully'));
});

/**
 * Manage Daily Content
 */
exports.createDailyContent = catchAsync(async (req, res) => {
  const { type, title, content, zodiacSign, imageUrl } = req.body;

  const newContent = await prisma.dailyContent.create({
    data: { type: type.toUpperCase(), title, content, zodiacSign, imageUrl },
  });

  res.status(201).json(new ApiResponse(201, newContent, 'Daily content published'));
});

/**
 * Update Admin Settings
 */
exports.updateSettings = catchAsync(async (req, res) => {
  const { platformCommissionPercent, freeMinutesSignup, freeMinutesDailySOS, minRechargeAmount } = req.body;

  const updateData = {};
  if (platformCommissionPercent) updateData.platformCommissionPercent = parseFloat(platformCommissionPercent);
  if (freeMinutesSignup) updateData.freeMinutesSignup = parseInt(freeMinutesSignup);
  if (freeMinutesDailySOS) updateData.freeMinutesDailySOS = parseInt(freeMinutesDailySOS);
  if (minRechargeAmount) updateData.minRechargeAmount = parseFloat(minRechargeAmount);

  const settings = await prisma.adminSettings.upsert({
    where: { id: 'global' },
    update: updateData,
    create: { id: 'global', ...updateData },
  });

  res.status(200).json(new ApiResponse(200, settings, 'Global settings updated'));
});

/**
 * Assign/Create a Counselor for SOS Feature
 */
exports.createCounselor = catchAsync(async (req, res, next) => {
  const { userId, displayName, bio, languages } = req.body;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return next(new AppError('User not found', 404));

  const existing = await prisma.counselor.findUnique({ where: { userId } });
  if (existing) return next(new AppError('User is already a counselor', 400));

  const counselor = await prisma.counselor.create({
    data: {
      userId,
      displayName: displayName || user.name || 'Anonymous Listener',
      bio,
      languages: languages || ['Hindi', 'English'],
      isApproved: true,
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { role: 'COUNSELOR' },
  });

  res.status(201).json(new ApiResponse(201, counselor, 'Counselor assigned successfully'));
});

/**
 * Credit user wallet (Admin override)
 */
exports.creditWallet = catchAsync(async (req, res, next) => {
  const { userId, amount, reason } = req.body;

  if (!amount || amount <= 0) return next(new AppError('Invalid amount', 400));

  let wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) wallet = await prisma.wallet.create({ data: { userId } });

  await prisma.wallet.update({
    where: { id: wallet.id },
    data: {
      balance: { increment: parseFloat(amount) },
      totalRecharged: { increment: parseFloat(amount) },
    },
  });

  await prisma.walletTransaction.create({
    data: {
      walletId: wallet.id,
      amount: parseFloat(amount),
      type: 'BONUS',
      status: 'COMPLETED',
      description: `Admin Credit: ${reason || 'Support Adjustment'}`,
    },
  });

  res.status(200).json(new ApiResponse(200, { balance: wallet.balance + parseFloat(amount) }, 'Wallet credited'));
});

/**
 * Get all users for admin directory
 */
exports.getUsers = catchAsync(async (req, res) => {
  const users = await prisma.user.findMany({
    include: {
      wallet: {
        select: { balance: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.status(200).json(new ApiResponse(200, users));
});

/**
 * Get all transactions for admin finance
 */
exports.getTransactions = catchAsync(async (req, res) => {
  const transactions = await prisma.walletTransaction.findMany({
    include: {
      wallet: {
        include: {
          user: { select: { name: true, phone: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 50 // Limit to last 50 for performance
  });

  // Calculate some quick stats for the grid
  const stats = await prisma.walletTransaction.aggregate({
    where: { status: 'COMPLETED' },
    _sum: { amount: true },
    _count: { id: true }
  });

res.status(200).json(new ApiResponse(200, { transactions, stats }));
});

/**
 * Get all live and waiting sessions (Admin Monitor)
 */
exports.getLiveSessions = catchAsync(async (req, res) => {
  const sessions = await prisma.chatSession.findMany({
    where: { 
      status: { in: ['ACTIVE', 'WAITING'] } 
    },
    include: {
      user: { select: { name: true, phone: true } },
      expert: { include: { user: { select: { name: true } } } },
      counselor: { include: { user: { select: { name: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json(new ApiResponse(200, sessions));
});

/**
 * Manually assign a waiting session to an expert
 */
exports.assignSession = catchAsync(async (req, res, next) => {
  const { sessionId } = req.params;
  const { expertId, counselorId } = req.body;

  const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  if (!session) return next(new AppError('Session not found', 404));

  const updated = await prisma.chatSession.update({
    where: { id: sessionId },
    data: { 
        expertId: expertId || session.expertId, 
        counselorId: counselorId || session.counselorId 
    },
  });

  // Notify the assigned party via Socket
  try {
    const { getIO } = require('../../socket');
    const io = getIO();
    const portal = expertId ? `expert_portal:${expertId}` : `counselor_portal:${counselorId}`;
    io.to(portal).emit('new_ritual_request', { session: updated });
  } catch (err) {
    console.error('⚠️ [ADMIN_ASSIGN] Socket notify failed:', err.message);
  }

  res.status(200).json(new ApiResponse(200, updated, 'Session manually rerouted.'));
});

/**
 * Force terminate a session (Moderation)
 */
exports.terminateSession = catchAsync(async (req, res, next) => {
  const { sessionId } = req.params;

  const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  if (!session) return next(new AppError('Session not found', 404));

  const updated = await prisma.chatSession.update({
    where: { id: sessionId },
    data: { status: 'TERMINATED', endedAt: new Date() },
  });

  // Notify participants to disconnect
  try {
    const { getIO } = require('../../socket');
    const io = getIO();
    io.to(`chat:${sessionId}`).emit('session_ended', { reason: 'ADMIN_TERMINATED' });
  } catch (err) {
     console.error('⚠️ [ADMIN_TERMINATE] Socket notify failed:', err.message);
  }

  res.status(200).json(new ApiResponse(200, updated, 'Session terminated by high command.'));
});
