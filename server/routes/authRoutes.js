import express from 'express';
import { protect, verifySupabaseOnly } from '../middleware/auth.js';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import {
  syncUser,
  getMe,
  updateProfile,
  checkSimilar,
} from '../controllers/authController.js';

const router = express.Router();

/**
 * POST /api/auth/sync
 * Sync Supabase user into MongoDB after login.
 * Validates the Supabase JWT first; syncUser creates the MongoDB user if absent.
 */
router.post('/sync', verifySupabaseOnly, syncUser);

/**
 * GET /api/auth/me
 * Returns the current user's MongoDB profile.
 */
router.get('/me', protect, getMe);

/**
 * PUT /api/auth/profile
 * Update name and/or phone of the logged-in user.
 */
router.put(
  '/profile',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters'),
    body('phone')
      .optional()
      .trim()
      .matches(/^[+\d\s\-().]{7,20}$/)
      .withMessage('Invalid phone number format'),
  ],
  validate,
  updateProfile
);

/**
 * GET /api/auth/check-similar
 * Check for similar/nearby complaints before submitting.
 * Query: category, lat, lng, title
 */
router.get('/check-similar', protect, checkSimilar);

export default router;
