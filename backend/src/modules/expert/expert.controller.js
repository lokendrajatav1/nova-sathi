const prisma = require('../../config/prisma');
const redis = require('../../config/redis');
const catchAsync = require('../../utils/catchAsync');
const AppError = require('../../utils/AppError');
const ApiResponse = require('../../utils/ApiResponse');

/**
 * List experts (public — for buyers)
 */
exports.listExperts = catchAsync(async (req, res) => {
  const { category, minPrice, maxPrice, minRating, language, online, sort, page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const where = { status: 'APPROVED' };

  if (category) where.specializations = { has: category };
  if (language) where.languages = { has: language };
  if (online === 'true') where.isOnline = true;
  if (minPrice || maxPrice) {
    where.pricePerMinute = {};
    if (minPrice) where.pricePerMinute.gte = parseFloat(minPrice);
    if (maxPrice) where.pricePerMinute.lte = parseFloat(maxPrice);
  }
  if (minRating) where.avgRating = { gte: parseFloat(minRating) };

  let orderBy = { avgRating: 'desc' };
  if (sort === 'price_low') orderBy = { pricePerMinute: 'asc' };
  if (sort === 'price_high') orderBy = { pricePerMinute: 'desc' };
  if (sort === 'experience') orderBy = { experience: 'desc' };
  if (sort === 'sessions') orderBy = { totalSessions: 'desc' };

  const [experts, total] = await Promise.all([
    prisma.expert.findMany({
      where,
      include: {
        user: { select: { name: true, avatar: true, phone: true } },
        reviews: { take: 3, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } },
      },
      orderBy,
      skip: parseInt(skip),
      take: parseInt(limit),
    }),
    prisma.expert.count({ where }),
  ]);

  res.status(200).json(new ApiResponse(200, {
    experts,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  }));
});

/**
 * Get single expert profile (public)
 */
exports.getExpertProfile = catchAsync(async (req, res, next) => {
  const expert = await prisma.expert.findUnique({
    where: { id: req.params.expertId },
    include: {
      user: { select: { name: true, avatar: true } },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: { user: { select: { name: true, avatar: true } } },
      },
      documents: { where: { verified: true }, select: { type: true, url: true } },
    },
  });

  if (!expert || expert.status !== 'APPROVED') {
    return next(new AppError('Expert not found', 404));
  }

  res.status(200).json(new ApiResponse(200, expert));
});

/**
 * Expert onboarding (multi-step registration)
 */
exports.registerExpert = catchAsync(async (req, res, next) => {
  const { displayName, bio, shortBio, specializations, languages, experience, pricePerMinute, education, location } = req.body;

  const existing = await prisma.expert.findUnique({ where: { userId: req.user.id } });
  if (existing) return next(new AppError('You already have an expert profile', 400));

  const profileImage = req.file ? req.file.path : null;

  const expert = await prisma.expert.create({
    data: {
      userId: req.user.id,
      displayName: displayName || req.user.name || 'Expert',
      bio,
      shortBio,
      specializations: Array.isArray(specializations) ? specializations : (specializations ? [specializations] : []),
      languages: Array.isArray(languages) ? languages : (languages ? [languages] : ['Hindi', 'English']),
      experience: parseInt(experience) || 0,
      pricePerMinute: parseFloat(pricePerMinute) || 10,
      education,
      location,
      profileImage,
    },
  });

  // Update user role
  await prisma.user.update({
    where: { id: req.user.id },
    data: { role: 'EXPERT' },
  });

  res.status(201).json(new ApiResponse(201, expert, 'Expert registration submitted. Pending admin approval.'));
});

/**
 * Upload verification documents
 */
exports.uploadDocument = catchAsync(async (req, res, next) => {
  const { type, url } = req.body;

  const expert = await prisma.expert.findUnique({ where: { userId: req.user.id } });
  if (!expert) return next(new AppError('Expert profile not found', 404));

  const doc = await prisma.expertDocument.create({
    data: { expertId: expert.id, type, url },
  });

  res.status(201).json(new ApiResponse(201, doc, 'Document uploaded'));
});

/**
 * Expert dashboard — own stats
 */
exports.getDashboard = catchAsync(async (req, res, next) => {
  const expert = await prisma.expert.findUnique({
    where: { userId: req.user.id },
    include: {
      chatSessions: {
        where: { status: { in: ['COMPLETED', 'WAITING', 'ACTIVE'] } },
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true, status: true, totalMinutes: true, totalAmount: true, isFreeSession: true,
          userId: true, expertId: true,
          startedAt: true, endedAt: true, type: true, createdAt: true,
          user: { select: { name: true, avatar: true } },
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 50 // sidebar needs at least the last one
          }
        },
      },
      payouts: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  });

  if (!expert) return next(new AppError('Expert profile not found', 404));

  // Calculate earnings breakdown
  const commissionRate = expert.commissionPercent || parseFloat(process.env.PLATFORM_COMMISSION_PERCENT) || 30;
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);

  const todaySessions = await prisma.chatSession.aggregate({
    where: { expertId: expert.id, status: 'COMPLETED', endedAt: { gte: todayStart } },
    _sum: { totalAmount: true, totalMinutes: true },
    _count: true,
  });

  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const monthSessions = await prisma.chatSession.aggregate({
    where: { expertId: expert.id, status: 'COMPLETED', endedAt: { gte: monthStart } },
    _sum: { totalAmount: true, totalMinutes: true },
    _count: true,
  });

  res.status(200).json(new ApiResponse(200, {
    expert,
    commissionRate,
    today: {
      earnings: (todaySessions._sum.totalAmount || 0) * (1 - commissionRate / 100),
      minutes: todaySessions._sum.totalMinutes || 0,
      sessions: todaySessions._count || 0,
    },
    month: {
      earnings: (monthSessions._sum.totalAmount || 0) * (1 - commissionRate / 100),
      minutes: monthSessions._sum.totalMinutes || 0,
      sessions: monthSessions._count || 0,
    },
  }));
});

/**
 * Toggle online/offline
 */
exports.toggleOnline = catchAsync(async (req, res, next) => {
  console.log(`📡 [TOGGLE_ONLINE] User ${req.user.id} (Role: ${req.user.role}) is attempting to flip status`);
  
  const expert = await prisma.expert.findUnique({ where: { userId: req.user.id } });
  if (!expert) {
    console.error(`❌ [TOGGLE_ONLINE] Expert profile NOT FOUND for user ${req.user.id}`);
    return next(new AppError('Expert profile not found', 404));
  }

  const updated = await prisma.expert.update({
    where: { id: expert.id },
    data: { isOnline: !expert.isOnline, lastSeen: new Date() },
  });

  // Update Redis for fast availability lookup
  if (updated.isOnline) {
    await redis.sadd('online:experts', expert.id);
  } else {
    await redis.srem('online:experts', expert.id);
  }

  res.status(200).json(new ApiResponse(200, { isOnline: updated.isOnline }, `You are now ${updated.isOnline ? 'Online' : 'Offline'}`));
});

/**
 * Update expert profile
 */
exports.updateExpertProfile = catchAsync(async (req, res, next) => {
  const { displayName, bio, shortBio, specializations, languages, experience, pricePerMinute, education, location } = req.body;
  const expert = await prisma.expert.findUnique({ where: { userId: req.user.id } });
  if (!expert) return next(new AppError('Expert profile not found', 404));

  const updateData = {};
  if (displayName !== undefined) updateData.displayName = displayName;
  if (bio !== undefined) updateData.bio = bio;
  if (shortBio !== undefined) updateData.shortBio = shortBio;
  if (specializations !== undefined) updateData.specializations = specializations;
  if (languages !== undefined) updateData.languages = languages;
  if (experience !== undefined) updateData.experience = parseInt(experience);
  if (pricePerMinute !== undefined) updateData.pricePerMinute = parseFloat(pricePerMinute);
  if (education !== undefined) updateData.education = education;
  if (location !== undefined) updateData.location = location;

  // Profile image upload handling
  if (req.file) {
    updateData.profileImage = req.file.path;
  }

  const updated = await prisma.expert.update({ where: { id: expert.id }, data: updateData });
  res.status(200).json(new ApiResponse(200, updated, 'Profile updated'));
});

/**
 * Request payout
 */
exports.requestPayout = catchAsync(async (req, res, next) => {
  const { amount } = req.body;
  const expert = await prisma.expert.findUnique({ where: { userId: req.user.id } });
  if (!expert) return next(new AppError('Expert profile not found', 404));

  const commissionRate = expert.commissionPercent || parseFloat(process.env.PLATFORM_COMMISSION_PERCENT) || 30;
  const netEarnings = expert.totalEarnings * (1 - commissionRate / 100);

  // Sum already paid out
  const paidOut = await prisma.payout.aggregate({
    where: { expertId: expert.id, status: 'COMPLETED' },
    _sum: { amount: true },
  });

  const available = netEarnings - (paidOut._sum.amount || 0);

  if (parseFloat(amount) > available) {
    return next(new AppError(`Insufficient balance. Available: ₹${available.toFixed(2)}`, 400));
  }

  const payout = await prisma.payout.create({
    data: { expertId: expert.id, amount: parseFloat(amount) },
  });

  res.status(201).json(new ApiResponse(201, payout, 'Payout request submitted'));
});

/**
 * Submit a review for an expert
 */
exports.submitReview = catchAsync(async (req, res, next) => {
  const { expertId } = req.params;
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return next(new AppError('Rating must be between 1 and 5', 400));
  }

  const review = await prisma.expertReview.create({
    data: { userId: req.user.id, expertId, rating: parseInt(rating), comment },
  });

  // Recalculate average rating
  const avg = await prisma.expertReview.aggregate({
    where: { expertId },
    _avg: { rating: true },
  });

  await prisma.expert.update({
    where: { id: expertId },
    data: { avgRating: avg._avg.rating || 0 },
  });

  res.status(201).json(new ApiResponse(201, review, 'Review submitted'));
});
