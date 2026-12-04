import express from 'express';
import { body, param } from 'express-validator';
import { protect, optionalAuth } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { uploadImages, handleUploadError } from '../middleware/upload.js';
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  getMyComplaints,
  toggleSupport,
  updateComplaint,
  deleteComplaint,
  getPublicStats,
  getLatestComplaints,
  getCitizenDashboard,
  checkSimilarComplaints,
} from '../controllers/complaintController.js';

const router = express.Router();

const CATEGORIES = [
  'Garbage & Sanitation',
  'Roads & Potholes',
  'Water Supply',
  'Drainage & Sewage',
  'Electricity',
  'Street Lighting',
  'Parks & Recreation',
  'Noise Pollution',
  'Other',
];

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

// ─── Fixed / Specific routes (MUST precede parameterized :id routes) ──────────

/**
 * GET /api/complaints/stats
 * Public platform statistics (total, resolved, in progress, citizens)
 */
router.get('/stats', getPublicStats);

/**
 * GET /api/complaints/latest
 * Recent complaints showcase for landing page
 */
router.get('/latest', getLatestComplaints);

/**
 * GET /api/complaints/check-similar
 * Check for duplicate/nearby reports
 */
router.get('/check-similar', checkSimilarComplaints);

/**
 * GET /api/complaints/my & /api/complaints/my/list
 * Citizen complaints list
 */
router.get('/my', protect, getMyComplaints);
router.get('/my/list', protect, getMyComplaints);

/**
 * GET /api/complaints/my/dashboard
 * Citizen dashboard statistics, activity, and trend
 */
router.get('/my/dashboard', protect, getCitizenDashboard);

/**
 * GET /api/complaints/public
 * Public list alias
 */
router.get('/public', optionalAuth, getComplaints);

/**
 * GET /api/complaints/public/:id
 * Public detail alias
 */
router.get('/public/:id', optionalAuth, getComplaintById);

/**
 * GET /api/complaints
 * Public list with optional filters
 */
router.get('/', optionalAuth, getComplaints);

/**
 * POST /api/complaints
 * Submit a new complaint (with optional image upload)
 */
router.post(
  '/',
  protect,
  (req, res, next) =>
    uploadImages(req, res, (err) => {
      if (err) return handleUploadError(err, req, res, next);
      next();
    }),
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ min: 5, max: 150 })
      .withMessage('Title must be between 5 and 150 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),
    body('category')
      .notEmpty()
      .withMessage('Category is required')
      .isIn(CATEGORIES)
      .withMessage('Invalid category'),
    body('locationName')
      .trim()
      .notEmpty()
      .withMessage('Location name is required'),
    body('latitude')
      .optional()
      .isFloat({ min: -90, max: 90 })
      .withMessage('Invalid latitude'),
    body('longitude')
      .optional()
      .isFloat({ min: -180, max: 180 })
      .withMessage('Invalid longitude'),
    body('priority')
      .optional()
      .isIn(PRIORITIES)
      .withMessage('Invalid priority'),
  ],
  validate,
  createComplaint
);

// ─── Dynamic :id routes ──────────────────────────────────────────────────────

/**
 * GET /api/complaints/:id
 * Get a single complaint by complaintId (CS-...) or MongoDB _id
 */
router.get('/:id', optionalAuth, getComplaintById);

/**
 * PUT /api/complaints/:id
 * Update own Pending complaint
 */
router.put(
  '/:id',
  protect,
  (req, res, next) =>
    uploadImages(req, res, (err) => {
      if (err) return handleUploadError(err, req, res, next);
      next();
    }),
  [
    param('id').notEmpty().withMessage('Complaint ID is required'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 5, max: 150 })
      .withMessage('Title must be between 5 and 150 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),
    body('priority')
      .optional()
      .isIn(PRIORITIES)
      .withMessage('Invalid priority'),
  ],
  validate,
  updateComplaint
);

/**
 * DELETE /api/complaints/:id
 * Soft-delete own Pending complaint
 */
router.delete('/:id', protect, deleteComplaint);

/**
 * POST /api/complaints/:id/support
 * Toggle support on a complaint
 */
router.post('/:id/support', protect, toggleSupport);

export default router;
