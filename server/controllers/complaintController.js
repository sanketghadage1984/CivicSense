import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import { generateComplaintId } from '../utils/complaintId.js';
import { findSimilarComplaints } from '../utils/similarity.js';
import { successResponse, errorResponse, buildPagination } from '../utils/apiResponse.js';
import { deleteImages } from '../services/cloudinaryService.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

const ALLOWED_SORT_FIELDS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  'most-supported': { supportCount: -1 },
  priority: { priority: -1, createdAt: -1 },
};

const buildBaseFilter = (query) => {
  const filter = { isActive: true };

  if (query.category) filter.category = query.category;
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  if (query.dateFrom || query.dateTo) {
    filter.createdAt = {};
    if (query.dateFrom) filter.createdAt.$gte = new Date(query.dateFrom);
    if (query.dateTo) {
      const to = new Date(query.dateTo);
      to.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = to;
    }
  }

  return filter;
};

// ─── Controllers ────────────────────────────────────────────────────────────

/**
 * POST /api/complaints
 * Create a new complaint. Images uploaded via multer to Cloudinary.
 */
export const createComplaint = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      locationName,
      latitude,
      longitude,
      priority,
    } = req.body;

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    // Build image array from uploaded files
    const images = (req.files || []).map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));

    // Generate human-readable ID
    const complaintId = await generateComplaintId(locationName);

    const complaint = await Complaint.create({
      complaintId,
      title,
      description,
      category,
      locationName,
      latitude: isNaN(lat) ? undefined : lat,
      longitude: isNaN(lng) ? undefined : lng,
      location: {
        type: 'Point',
        coordinates: [isNaN(lng) ? 0 : lng, isNaN(lat) ? 0 : lat],
      },
      priority: priority || 'Medium',
      images,
      userId: req.user._id,
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: req.user._id,
          remark: 'Complaint submitted',
        },
      ],
    });

    await complaint.populate('userId', 'name email avatar');

    return successResponse(res, complaint, 'Complaint submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints
 * Public list with filters, full-text search, sorting, and pagination.
 */
export const getComplaints = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = buildBaseFilter(req.query);
    const sort = ALLOWED_SORT_FIELDS[req.query.sortBy] || { createdAt: -1 };

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('userId', 'name avatar')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Complaint.countDocuments(filter),
    ]);

    return successResponse(
      res,
      complaints,
      'Complaints fetched',
      200,
      buildPagination(page, limit, total)
    );
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/my
 * Authenticated citizen's own complaints with optional filters.
 */
export const getMyComplaints = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = buildBaseFilter(req.query);
    filter.userId = req.user._id;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Complaint.countDocuments(filter),
    ]);

    return successResponse(
      res,
      complaints,
      'Your complaints fetched',
      200,
      buildPagination(page, limit, total)
    );
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/:id
 * Public detail view — accepts complaintId (CS-...) or MongoDB _id.
 */
export const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Determine if it's a human-readable ID or ObjectId
    const isHumanId = id.startsWith('CS-');
    const query = isHumanId ? { complaintId: id } : { _id: id };

    const complaint = await Complaint.findOne({ ...query, isActive: true })
      .populate('userId', 'name email avatar')
      .populate('statusHistory.updatedBy', 'name role');

    if (!complaint) {
      return errorResponse(res, 'Complaint not found', 404);
    }

    return successResponse(res, complaint, 'Complaint fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/complaints/:id/support
 * Toggle support (upvote). A user can support a complaint only once.
 */
export const toggleSupport = async (req, res, next) => {
  try {
    const complaint = await Complaint.findOne({ _id: req.params.id, isActive: true });
    if (!complaint) return errorResponse(res, 'Complaint not found', 404);

    const userId = req.user._id;
    const alreadySupported = complaint.supporters.some((s) => s.equals(userId));

    if (alreadySupported) {
      // Remove support
      complaint.supporters.pull(userId);
      complaint.supportCount = Math.max(0, complaint.supportCount - 1);
    } else {
      complaint.supporters.push(userId);
      complaint.supportCount = complaint.supporters.length;
    }

    await complaint.save();

    return successResponse(
      res,
      {
        supported: !alreadySupported,
        supportCount: complaint.supportCount,
      },
      alreadySupported ? 'Support removed' : 'Complaint supported'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/complaints/:id
 * Citizen can update their own complaint ONLY if status is 'Pending'.
 */
export const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isActive: true,
    });

    if (!complaint) return errorResponse(res, 'Complaint not found', 404);

    if (complaint.status !== 'Pending') {
      return errorResponse(
        res,
        'Complaint can only be edited while in Pending status',
        400
      );
    }

    const { title, description, locationName, priority, latitude, longitude } = req.body;

    if (title) complaint.title = title.trim();
    if (description) complaint.description = description;
    if (locationName) complaint.locationName = locationName.trim();
    if (priority) complaint.priority = priority;

    if (latitude !== undefined && longitude !== undefined) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        complaint.latitude = lat;
        complaint.longitude = lng;
        complaint.location = { type: 'Point', coordinates: [lng, lat] };
      }
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
      }));
      complaint.images.push(...newImages);
    }

    await complaint.save();
    return successResponse(res, complaint, 'Complaint updated');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/complaints/:id
 * Soft-delete: citizen can delete their own Pending complaint.
 */
export const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isActive: true,
    });

    if (!complaint) return errorResponse(res, 'Complaint not found', 404);

    if (complaint.status !== 'Pending') {
      return errorResponse(res, 'Only Pending complaints can be deleted', 400);
    }

    // Soft delete
    complaint.isActive = false;
    await complaint.save();

    // Clean up Cloudinary images in the background
    deleteImages(complaint.images).catch(console.error);

    return successResponse(res, null, 'Complaint deleted');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/stats
 * Public counter stats for landing page.
 */
export const getPublicStats = async (req, res, next) => {
  try {
    const [totalIssues, resolved, inProgress, pending, activeCitizens] = await Promise.all([
      Complaint.countDocuments({ isActive: true }),
      Complaint.countDocuments({ isActive: true, status: 'Resolved' }),
      Complaint.countDocuments({ isActive: true, status: 'In Progress' }),
      Complaint.countDocuments({ isActive: true, status: 'Pending' }),
      User.countDocuments({ role: 'citizen', isActive: true }),
    ]);

    return successResponse(res, {
      totalIssues,
      resolved,
      inProgress,
      pending,
      activeCitizens: Math.max(activeCitizens, 1),
    }, 'Public stats fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/latest
 * Get recent complaints for landing / home showcase.
 */
export const getLatestComplaints = async (req, res, next) => {
  try {
    const limit = Math.min(20, parseInt(req.query.limit) || 6);
    const complaints = await Complaint.find({ isActive: true })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return successResponse(res, complaints, 'Latest complaints fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/my/dashboard
 * Aggregated metrics & trend specifically for the logged-in citizen.
 */
export const getCitizenDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [total, resolved, inProgress, pending, rejected, recentActivity, categoryBreakdown] = await Promise.all([
      Complaint.countDocuments({ userId, isActive: true }),
      Complaint.countDocuments({ userId, status: 'Resolved', isActive: true }),
      Complaint.countDocuments({ userId, status: 'In Progress', isActive: true }),
      Complaint.countDocuments({ userId, status: 'Pending', isActive: true }),
      Complaint.countDocuments({ userId, status: 'Rejected', isActive: true }),
      Complaint.find({ userId, isActive: true })
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
      Complaint.aggregate([
        { $match: { userId, isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    // Monthly trend for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyTrendAgg = await Complaint.aggregate([
      {
        $match: {
          userId,
          isActive: true,
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const match = monthlyTrendAgg.find((item) => item._id.year === y && item._id.month === m);
      monthlyTrend.push({
        month: months[d.getMonth()],
        year: y,
        count: match ? match.count : 0,
      });
    }

    return successResponse(res, {
      stats: {
        total,
        resolved,
        inProgress,
        pending,
        rejected,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
      },
      recentActivity,
      categoryBreakdown: categoryBreakdown.map((c) => ({ name: c._id, count: c.count })),
      monthlyTrend,
    }, 'Citizen dashboard data fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/check-similar
 */
export const checkSimilarComplaints = async (req, res, next) => {
  try {
    const { category, lat, lng, title } = req.query;
    if (!lat || !lng) {
      return successResponse(res, [], 'Coordinates required for similarity check');
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    if (isNaN(latitude) || isNaN(longitude)) {
      return successResponse(res, [], 'Invalid coordinates');
    }

    const similar = await findSimilarComplaints(category, latitude, longitude, title || '', 1000);
    return successResponse(res, similar, 'Similar complaints checked');
  } catch (err) {
    next(err);
  }
};
