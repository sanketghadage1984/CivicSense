import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { findSimilarComplaints } from '../utils/similarity.js';

/**
 * POST /api/auth/sync
 * Called after successful Supabase login.
 * Finds or creates the MongoDB User document from the JWT payload.
 */
export const syncUser = async (req, res, next) => {
  try {
    const { sub: supabaseUserId, email, user_metadata, app_metadata } = req.supabasePayload;
    const supabaseRole = app_metadata?.role === 'admin' ? 'admin' : 'citizen';

    // Try to find existing user
    let user = await User.findOne({ supabaseUserId });

    if (!user) {
      // Create new user — derive name from metadata or email prefix
      const name =
        user_metadata?.full_name ||
        user_metadata?.name ||
        email?.split('@')[0] ||
        'CivicSense User';

      user = await User.create({
        supabaseUserId,
        email: email || req.body.email || '',
        name,
        phone: user_metadata?.phone || '',
        role: supabaseRole,
        avatar: user_metadata?.avatar_url || user_metadata?.picture || '',
      });
    } else {
      // Update email/avatar/role if changed in Supabase
      let changed = false;
      if (email && user.email !== email.toLowerCase()) {
        user.email = email.toLowerCase();
        changed = true;
      }
      if (supabaseRole === 'admin' && user.role !== 'admin') {
        user.role = 'admin';
        changed = true;
      }
      const avatar = user_metadata?.avatar_url || user_metadata?.picture;
      if (avatar && !user.avatar) {
        user.avatar = avatar;
        changed = true;
      }
      if (changed) await user.save();
    }

    return successResponse(res, user, 'User synced successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the authenticated user's MongoDB profile.
 */
export const getMe = async (req, res, next) => {
  try {
    return successResponse(res, req.user, 'User profile fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/auth/profile
 * Update the authenticated user's name and phone.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = req.user;

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();

    await user.save();
    return successResponse(res, user, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/check-similar
 * Query params: category, lat, lng, title
 * Returns similar/nearby complaints before the user submits a new one.
 */
export const checkSimilar = async (req, res, next) => {
  try {
    const { category, lat, lng, title = '', description = '' } = req.query;

    if (!category || lat == null || lng == null) {
      return errorResponse(res, 'category, lat, and lng are required query parameters', 400);
    }

    const similar = await findSimilarComplaints(category, lat, lng, title, description);
    return successResponse(res, similar, `Found ${similar.length} similar complaint(s)`);
  } catch (err) {
    next(err);
  }
};
