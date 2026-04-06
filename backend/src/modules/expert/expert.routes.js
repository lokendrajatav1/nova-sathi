const express = require('express');
const router = express.Router();
const expertController = require('./expert.controller');
const { protect, restrictTo, optionalAuth } = require('../../middleware/auth.middleware');
const { upload } = require('../../config/cloudinary');

// Public routes
router.get('/', optionalAuth, expertController.listExperts);
router.get('/:expertId', optionalAuth, expertController.getExpertProfile);

// Authenticated user routes
router.post('/:expertId/review', protect, expertController.submitReview);

// Expert-only routes
router.post('/register', protect, upload.single('profileImage'), expertController.registerExpert);
router.post('/documents', protect, restrictTo('EXPERT'), expertController.uploadDocument);
router.get('/dashboard/me', protect, restrictTo('EXPERT'), expertController.getDashboard);
router.patch('/toggle-online', protect, restrictTo('EXPERT'), expertController.toggleOnline);
router.patch('/profile', protect, restrictTo('EXPERT'), upload.single('profileImage'), expertController.updateExpertProfile);
router.post('/payout', protect, restrictTo('EXPERT'), expertController.requestPayout);

module.exports = router;
