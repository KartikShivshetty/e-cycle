import { Router } from 'express';
import { getPlatformImpact, getUserPersonalImpact } from '../controllers/impact.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Public: platform-wide real impact analytics
router.get('/platform', getPlatformImpact);

// Protected: personal user impact
router.get('/personal', requireAuth, getUserPersonalImpact);

export default router;
