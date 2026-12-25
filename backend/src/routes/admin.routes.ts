import { Router } from 'express';
import {
  getAdminDashboardOverview,
  getAllUsers,
  toggleUserStatus,
  getAllRecyclersAdmin,
  updateRecyclerAccountStatus,
  getAllRequestsAdmin,
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
} from '../controllers/admin.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createCategorySchema, updateCategorySchema } from '../validators/schemas';

const router = Router();

// All routes strictly protected by admin role
router.use(requireAuth, requireRole('admin'));

router.get('/overview', getAdminDashboardOverview);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/recyclers', getAllRecyclersAdmin);
router.patch('/recyclers/:id/account-status', updateRecyclerAccountStatus);
router.get('/requests', getAllRequestsAdmin);
router.get('/categories', getAllCategoriesAdmin);
router.post('/categories', validateBody(createCategorySchema), createCategory);
router.patch('/categories/:id', validateBody(updateCategorySchema), updateCategory);

export default router;
