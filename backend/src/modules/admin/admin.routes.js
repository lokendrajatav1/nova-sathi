const express = require('express');
const router = express.Router();
const adminController = require('./admin.controller');
const { protect, restrictTo } = require('../../middleware/auth.middleware');

router.use(protect, restrictTo('ADMIN'));

router.get('/overview', adminController.getOverview);
router.get('/experts/pending', adminController.getPendingExperts);
router.patch('/experts/:expertId/approve', adminController.approveExpert);
router.post('/daily/content', adminController.createDailyContent);
router.patch('/settings', adminController.updateSettings);
router.post('/counselors', adminController.createCounselor);
router.post('/wallet/credit', adminController.creditWallet);
router.get('/users', adminController.getUsers);
router.get('/transactions', adminController.getTransactions);

// Session Control Matrix
router.get('/sessions/live', adminController.getLiveSessions);
router.post('/sessions/:sessionId/assign', adminController.assignSession);
router.post('/sessions/:sessionId/terminate', adminController.terminateSession);

module.exports = router;
