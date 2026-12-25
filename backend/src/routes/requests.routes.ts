import { Router } from 'express';
import {
  createDisposalRequest,
  getUserRequests,
  getRecyclerRequests,
  updateRequestStatus,
  getRequestById,
  cancelRequest,
} from '../controllers/requests.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createDisposalRequestSchema,
  updateRequestStatusSchema,
} from '../validators/schemas';

const router = Router();

// General User
router.post(
  '/create',
  requireAuth,
  requireRole('user'),
  validateBody(createDisposalRequestSchema),
  createDisposalRequest
);
router.get('/my-requests', requireAuth, requireRole('user'), getUserRequests);
router.patch('/:id/cancel', requireAuth, requireRole('user'), cancelRequest);

// Recycler
router.get('/incoming', requireAuth, requireRole('recycler'), getRecyclerRequests);
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('recycler', 'admin'),
  validateBody(updateRequestStatusSchema),
  updateRequestStatus
);

// Shared detail view (owner, assigned recycler, or admin)
router.get('/:id', requireAuth, getRequestById);

export default router;
