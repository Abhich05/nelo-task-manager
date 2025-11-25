import { Router } from 'express';
import { register, login, getProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { registerValidation, loginValidation, validate } from '../middleware/validation.js';

const router = Router();

// POST /api/auth/register - Register a new user
router.post('/register', registerValidation, validate, register);

// POST /api/auth/login - Login user
router.post('/login', loginValidation, validate, login);

// GET /api/auth/profile - Get current user profile (protected)
router.get('/profile', authenticate, getProfile);

export default router;
