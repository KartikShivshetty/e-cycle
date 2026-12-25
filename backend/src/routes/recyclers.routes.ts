import { Router } from 'express';
import { getRecyclers, getRecyclerById } from '../controllers/recyclers.controller';

const router = Router();

// Public: discovery & search
router.get('/', getRecyclers);
router.get('/:id', getRecyclerById);

export default router;
