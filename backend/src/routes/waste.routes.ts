import { Router } from 'express';
import {
  getCategories,
  getRecommendationsForCategory,
  submitWasteItem,
  getUserWasteItems,
  getWasteItemById,
  futureAIPreview,
} from '../controllers/waste.controller';
import { requireAuth } from '../middleware/auth';
import { uploadWasteImage } from '../middleware/upload';
import { validateBody } from '../middleware/validate';
import { submitWasteSchema } from '../validators/schemas';

const router = Router();

// Public: categories & recommendations
router.get('/categories', getCategories);
router.get('/categories/:categoryId/recommendations', getRecommendationsForCategory);

// Protected: waste submission & history
router.post(
  '/submit',
  requireAuth,
  uploadWasteImage.single('image'),
  validateBody(submitWasteSchema),
  submitWasteItem
);
router.get('/my-items', requireAuth, getUserWasteItems);
router.get('/items/:id', requireAuth, getWasteItemById);

// Transparent Future AI Preview Hook
router.post('/ai-preview', uploadWasteImage.single('image'), futureAIPreview);

export default router;
