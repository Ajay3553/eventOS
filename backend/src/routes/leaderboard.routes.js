import { Router } from 'express';
import { getEventLeaderboard, getParticipantScore, getTopPerformers, getOrganizationLeaderboard, updateScore } from '../controllers/leaderboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.get('/top', getTopPerformers);
router.get('/organizations', getOrganizationLeaderboard);
router.get('/event/:eventId', getEventLeaderboard);

// Protected routes
router.get('/event/:eventId/user/:userId', protect, getParticipantScore);
router.route('/event/:eventId/user/:userId')
  .post(protect, updateScore)
  .put(protect, updateScore);

export default router;
