import Notification from '../models/Notification.js';
import { successResponse, errorResponse, buildPagination } from '../utils/apiResponse.js';

/**
 * GET /api/notifications
 * Paginated list of the authenticated user's notifications, newest first.
 */
export const getNotifications = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 15));
    const skip = (page - 1) * limit;

    const filter = { userId: req.user._id };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(filter),
    ]);

    return successResponse(
      res,
      notifications,
      'Notifications fetched',
      200,
      buildPagination(page, limit, total)
    );
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/notifications/unread-count
 * Returns the count of unread notifications for the authenticated user.
 */
export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false,
    });

    return successResponse(res, { unreadCount: count }, 'Unread count fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifications/:id/read
 * Mark a single notification as read.
 */
export const markOneRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!notification) return errorResponse(res, 'Notification not found', 404);

    notification.isRead = true;
    await notification.save();

    return successResponse(res, notification, 'Notification marked as read');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifications/read-all
 * Mark all of the authenticated user's notifications as read.
 */
export const markAllRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    return successResponse(
      res,
      { modifiedCount: result.modifiedCount },
      'All notifications marked as read'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/notifications/:id
 * Delete a single notification.
 */
export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!notification) return errorResponse(res, 'Notification not found', 404);

    return successResponse(res, null, 'Notification deleted');
  } catch (err) {
    next(err);
  }
};
