import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { registerLimiter, loginLimiter } from '../middleware/rateLimit.js';
import { registerSchema, loginSchema } from '../validators/authValidators.js';
import { register, login, logout, me } from '../controllers/authController.js';

const router = Router();

router.post('/register', registerLimiter, validate({ body: registerSchema }), register);
router.post('/login', loginLimiter, validate({ body: loginSchema }), login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

export default router;
