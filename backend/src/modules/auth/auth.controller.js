const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const redis = require('../../config/redis');
const catchAsync = require('../../utils/catchAsync');
const AppError = require('../../utils/AppError');
const ApiResponse = require('../../utils/ApiResponse');
const { generateOTP } = require('../../utils/encryption');

const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
};

/**
 * Send OTP to phone number
 */
exports.sendOTP = catchAsync(async (req, res, next) => {
  const { phone } = req.body;

  if (!phone || phone.length < 10) {
    return next(new AppError('Please provide a valid phone number.', 400));
  }

  // Generate OTP
  const otp = generateOTP(parseInt(process.env.OTP_LENGTH) || 6);
  const otpExpiry = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 5) * 60 * 1000);

  // Upsert user with OTP
  await prisma.user.upsert({
    where: { phone },
    update: { otp, otpExpiry },
    create: { phone, otp, otpExpiry },
  });

  // Store in Redis for faster lookup
  await redis.setex(`otp:${phone}`, 300, otp);

  // TODO: In production, integrate SMS gateway (MSG91/Twilio)
  console.log(`📱 OTP for ${phone}: ${otp}`);

  res.status(200).json(new ApiResponse(200, { phone }, 'OTP sent successfully'));
});

/**
 * Verify OTP & Login
 */
exports.verifyOTP = catchAsync(async (req, res, next) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return next(new AppError('Phone number and OTP are required.', 400));
  }

  const user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    return next(new AppError('No account found with this phone number.', 404));
  }

  // Validate OTP
  if (user.otp !== otp || new Date() > new Date(user.otpExpiry)) {
    return next(new AppError('Invalid or expired OTP.', 401));
  }

  // Check if this is first login (signup bonus)
  const isNewUser = !user.signupBonusUsed;

  // Clear OTP
  const updateData = { otp: null, otpExpiry: null };

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: updateData,
  });

  // Create wallet if doesn't exist
  let wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
  if (!wallet) {
    wallet = await prisma.wallet.create({ data: { userId: user.id } });
  }

  // Credit signup bonus (free minutes tracked separately, but credit wallet equivalent)
  if (isNewUser) {
    const bonusMinutes = parseInt(process.env.FREE_MINUTES_SIGNUP) || 5;
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: '🎉 Welcome to NovaSathi!',
        message: `You've received ${bonusMinutes} free minutes to chat with any expert. Start your cosmic journey now!`,
        type: 'PROMO',
      }
    });
  }

  // Issue tokens
  const token = signToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id);

  // Store refresh token in Redis
  await redis.setex(`refresh:${user.id}`, 30 * 24 * 60 * 60, refreshToken);

  // Clear OTP from Redis
  await redis.del(`otp:${phone}`);

  res.status(200).json(new ApiResponse(200, {
    user: {
      id: updatedUser.id,
      phone: updatedUser.phone,
      name: updatedUser.name,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      isNewUser,
    },
    token,
    refreshToken,
    wallet: { balance: wallet.balance },
  }, 'Logged in successfully'));
});

/**
 * Refresh Access Token
 */
exports.refreshToken = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token is required.', 400));
  }

  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

  // Validate against Redis
  const storedToken = await redis.get(`refresh:${decoded.id}`);
  if (storedToken !== refreshToken) {
    return next(new AppError('Invalid refresh token. Please login again.', 401));
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user || !user.isActive) {
    return next(new AppError('User not found or deactivated.', 401));
  }

  const newToken = signToken(user.id, user.role);

  res.status(200).json(new ApiResponse(200, { token: newToken }, 'Token refreshed'));
});

/**
 * Logout
 */
exports.logout = catchAsync(async (req, res) => {
  await redis.del(`refresh:${req.user.id}`);
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});
