import { Router } from 'express';
import {
  submitComplaint,
  getUserComplaints,
  getAllComplaintsAdmin,
  updateComplaintStatus,
} from '../controllers/complaints.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { submitComplaintSchema } from '../validators/schemas';

const router = Router();

// User complaints
router.post(
  '/submit',
  requireAuth,
  requireRole('user'),
  validateBody(submitComplaintSchema),
  submitComplaint
);
router.get('/my-complaints', requireAuth, requireRole('user'), getUserComplaints);

// Admin review
router.get('/all', requireAuth, requireRole('admin'), getAllComplaintsAdmin);
router.patch('/:id/status', requireAuth, requireRole('admin'), updateComplaintStatus);

export default router;
