import express from 'express';
import { body, param } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';
import validate from '../middleware/validate.js';
import { uploadResolutionImages, handleUploadError } from '../middleware/upload.js';
import {
  getDashboardStats,
  adminGetComplaints,
  adminGetComplaintById,
  updateComplaintStatus,
  adminGetUsers,
  adminGetUserById,
  getAnalytics,
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, adminOnly);

const VALID_STATUSES = ['Pending', 'In Progress', 'Under Review', 'Resolved', 'Rejected', 'Closed'];
const VALID_DEPARTMENTS = [
  'Sanitation',
  'Roads & Infrastructure',
  'Water Supply',
  'Drainage',
  'Electricity',
  'General Administration',
  '',
];

// ─── Dashboard ───────────────────────────────────────────────────────────────

/** GET /api/admin/dashboard */
router.get('/dashboard', getDashboardStats);

// ─── Complaints ──────────────────────────────────────────────────────────────

/** GET /api/admin/complaints */
router.get('/complaints', adminGetComplaints);

/** GET /api/admin/complaints/:id */
router.get('/complaints/:id', adminGetComplaintById);

/** PUT /api/admin/complaints/:id/status */
router.put(
  '/complaints/:id/status',
  (req, res, next) =>
    uploadResolutionImages(req, res, (err) => {
      if (err) return handleUploadError(err, req, res, next);
      next();
    }),
  [
    param('id').notEmpty().withMessage('Complaint ID is required'),
    body('status')
      .notEmpty().withMessage('Status is required')
      .isIn(VALID_STATUSES).withMessage('Invalid status value'),
    body('assignedDepartment')
      .optional()
      .isIn(VALID_DEPARTMENTS).withMessage('Invalid department'),
    body('adminRemarks')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Remarks must not exceed 1000 characters'),
  ],
  validate,
  updateComplaintStatus
);

// ─── Users ───────────────────────────────────────────────────────────────────

/** GET /api/admin/users */
router.get('/users', adminGetUsers);

/** GET /api/admin/users/:id */
router.get('/users/:id', adminGetUserById);

// ─── Analytics ───────────────────────────────────────────────────────────────

/** GET /api/admin/analytics */
router.get('/analytics', getAnalytics);

export default router;
