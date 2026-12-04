import express from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { uploadAvatar, handleUploadError } from '../middleware/upload.js';
import { getProfile, updateProfile, getPublicProfile } from '../controllers/userController.js';

const router = express.Router();

/** GET /api/users/profile — current user's profile */
router.get('/profile', protect, getProfile);

/** PUT /api/users/profile — update name, phone, avatar */
router.put(
  '/profile',
  protect,
  (req, res, next) =>
    uploadAvatar(req, res, (err) => {
      if (err) return handleUploadError(err, req, res, next);
      next();
    }),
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

/** GET /api/users/:id/public — public profile of any user */
router.get('/:id/public', getPublicProfile);

export default router;
