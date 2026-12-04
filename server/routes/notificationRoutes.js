import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getNotifications,
  getUnreadCount,
  markOneRead,
  markAllRead,
  deleteNotification,
} from '../controllers/notificationController.js';

const router = express.Router();

// All notification routes require authentication
router.use(protect);

/** GET /api/notifications */
router.get('/', getNotifications);

/** GET /api/notifications/unread-count */
router.get('/unread-count', getUnreadCount);

/** PUT /api/notifications/read-all */
router.put('/read-all', markAllRead);

/** PUT /api/notifications/:id/read */
router.put('/:id/read', markOneRead);

/** DELETE /api/notifications/:id */
router.delete('/:id', deleteNotification);

export default router;
