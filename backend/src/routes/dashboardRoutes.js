const express = require('express');
const { requireAuth } = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.use(requireAuth); // All dashboard routes are protected

router.get('/metrics', dashboardController.getMetrics);
router.get('/usage', dashboardController.getUsage);
router.get('/analytics/weekly', dashboardController.getWeeklyAnalytics);
router.get('/achievements', dashboardController.getAchievements);
router.get('/notifications', dashboardController.getNotifications);

router.post('/sync-session', dashboardController.syncSession);
router.post('/sync-usage', dashboardController.syncUsage);

module.exports = router;
