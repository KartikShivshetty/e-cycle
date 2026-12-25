import { Router } from 'express';
import {
  registerUser,
  registerRecycler,
  login,
  logout,
  getMe,
  updateProfile,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  loginSchema,
  registerUserSchema,
  registerRecyclerSchema,
  updateUserProfileSchema,
  updateRecyclerProfileSchema,
} from '../validators/schemas';

const router = Router();

router.post('/register/user', validateBody(registerUserSchema), registerUser);
router.post('/register/recycler', validateBody(registerRecyclerSchema), registerRecycler);
router.post('/login', validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', getMe);
router.patch('/profile', requireAuth, (req, res, next) => {
  const schema =
    req.session.role === 'recycler' ? updateRecyclerProfileSchema : updateUserProfileSchema;
  return validateBody(schema)(req, res, next);
}, updateProfile);

export default router;
