import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

/**
 * GET /api/users/profile
 * Returns the authenticated user's profile.
 */
export const getProfile = async (req, res, next) => {
  try {
    return successResponse(res, req.user, 'Profile fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/profile
 * Update name, phone, and optionally avatar.
 * Avatar upload is handled by the uploadAvatar middleware before this controller.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = req.user;

    if (name !== undefined) {
      if (!name.trim()) return errorResponse(res, 'Name cannot be empty', 400);
      user.name = name.trim();
    }

    if (phone !== undefined) {
      user.phone = phone.trim();
    }

    // Avatar uploaded via multer → cloudinary
    if (req.file) {
      user.avatar = req.file.path; // Cloudinary URL
    }

    await user.save();
    return successResponse(res, user, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id/public
 * Public profile: basic info + recent complaints (no email/phone).
 */
export const getPublicProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name avatar role createdAt')
      .lean();

    if (!user || !user.isActive) return errorResponse(res, 'User not found', 404);

    const complaints = await Complaint.find({ userId: user._id, isActive: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('complaintId title category status createdAt supportCount')
      .lean();

    return successResponse(res, { user, complaints }, 'Public profile fetched');
  } catch (err) {
    next(err);
  }
};
