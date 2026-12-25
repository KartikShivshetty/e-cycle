import { Router } from 'express';
import { getUserRewardsAndAchievements } from '../controllers/rewards.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/my-rewards', requireAuth, getUserRewardsAndAchievements);

export default router;
