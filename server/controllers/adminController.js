import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { successResponse, errorResponse, buildPagination } from '../utils/apiResponse.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Map complaint category to a responsible department.
 */
const CATEGORY_TO_DEPT = {
  'Garbage & Sanitation': 'Sanitation',
  'Roads & Potholes': 'Roads & Infrastructure',
  'Water Supply': 'Water Supply',
  'Drainage & Sewage': 'Drainage',
  Electricity: 'Electricity',
  'Street Lighting': 'Electricity',
  'Parks & Recreation': 'General Administration',
  'Noise Pollution': 'General Administration',
  Other: 'General Administration',
};

// ─── Dashboard ───────────────────────────────────────────────────────────────

/**
 * GET /api/admin/dashboard
 * Aggregated stats for the admin dashboard.
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalComplaints,
      pendingCount,
      inProgressCount,
      resolvedCount,
      rejectedCount,
      totalUsers,
      categoryBreakdown,
      monthlyTrend,
      statusDistribution,
      deptPerformance,
    ] = await Promise.all([
      Complaint.countDocuments({ isActive: true }),
      Complaint.countDocuments({ isActive: true, status: 'Pending' }),
      Complaint.countDocuments({ isActive: true, status: 'In Progress' }),
      Complaint.countDocuments({ isActive: true, status: 'Resolved' }),
      Complaint.countDocuments({ isActive: true, status: 'Rejected' }),
      User.countDocuments({ role: 'citizen', isActive: true }),

      // Category breakdown
      Complaint.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Monthly trend — last 6 months
      Complaint.aggregate([
        {
          $match: {
            isActive: true,
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
            },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // Status distribution
      Complaint.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Department performance
      Complaint.aggregate([
        { $match: { isActive: true, assignedDepartment: { $ne: '' } } },
        {
          $group: {
            _id: '$assignedDepartment',
            total: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
            },
          },
        },
        {
          $addFields: {
            resolutionRate: {
              $cond: [
                { $gt: ['$total', 0] },
                { $multiply: [{ $divide: ['$resolved', '$total'] }, 100] },
                0,
              ],
            },
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

    // Average resolution time (for resolved complaints with at least 2 history entries)
    const resolutionTimeAgg = await Complaint.aggregate([
      { $match: { isActive: true, status: 'Resolved' } },
      {
        $project: {
          resolutionTime: {
            $subtract: [{ $arrayElemAt: ['$statusHistory.timestamp', -1] }, '$createdAt'],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgMs: { $avg: '$resolutionTime' },
        },
      },
    ]);

    const avgResolutionDays =
      resolutionTimeAgg.length > 0
        ? parseFloat((resolutionTimeAgg[0].avgMs / (1000 * 60 * 60 * 24)).toFixed(1))
        : null;

    return successResponse(res, {
      totals: {
        complaints: totalComplaints,
        pending: pendingCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        rejected: rejectedCount,
        users: totalUsers,
      },
      avgResolutionDays,
      categoryBreakdown: categoryBreakdown.map((c) => ({ category: c._id, count: c.count })),
      monthlyTrend: monthlyTrend.map((m) => ({
        year: m._id.year,
        month: m._id.month,
        total: m.total,
        resolved: m.resolved,
      })),
      statusDistribution: statusDistribution.map((s) => ({
        status: s._id,
        count: s.count,
      })),
      deptPerformance: deptPerformance.map((d) => ({
        department: d._id,
        total: d.total,
        resolved: d.resolved,
        resolutionRate: parseFloat(d.resolutionRate.toFixed(1)),
      })),
    });
  } catch (err) {
    next(err);
  }
};

// ─── Complaints ──────────────────────────────────────────────────────────────

/**
 * GET /api/admin/complaints
 * Paginated list with all filters.
 */
export const adminGetComplaints = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.department) filter.assignedDepartment = req.query.department;

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    if (req.query.dateFrom || req.query.dateTo) {
      filter.createdAt = {};
      if (req.query.dateFrom) filter.createdAt.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) {
        const to = new Date(req.query.dateTo);
        to.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = to;
      }
    }

    const sort = { createdAt: -1 };
    if (req.query.sortBy === 'oldest') sort.createdAt = 1;
    if (req.query.sortBy === 'priority') { sort.priority = -1; sort.createdAt = -1; }
    if (req.query.sortBy === 'most-supported') sort.supportCount = -1;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('userId', 'name email phone avatar')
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
 * GET /api/admin/complaints/:id
 * Full detail view of a complaint.
 */
export const adminGetComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isHumanId = id.startsWith('CS-');
    const query = isHumanId ? { complaintId: id } : { _id: id };

    const complaint = await Complaint.findOne({ ...query, isActive: true })
      .populate('userId', 'name email phone avatar role')
      .populate('statusHistory.updatedBy', 'name role')
      .populate('supporters', 'name avatar');

    if (!complaint) return errorResponse(res, 'Complaint not found', 404);

    return successResponse(res, complaint, 'Complaint fetched');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/admin/complaints/:id/status
 * Admin updates status, department, remarks; may upload resolution images.
 * Creates a statusHistory entry and notifies the complaint owner.
 */
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, assignedDepartment, adminRemarks } = req.body;

    const complaint = await Complaint.findOne({ _id: req.params.id, isActive: true });
    if (!complaint) return errorResponse(res, 'Complaint not found', 404);

    if (!status) return errorResponse(res, 'status is required', 400);

    // Build statusHistory entry
    const historyEntry = {
      status,
      updatedBy: req.user._id,
      remark: adminRemarks || '',
      timestamp: new Date(),
    };

    complaint.statusHistory.push(historyEntry);
    complaint.status = status;

    if (assignedDepartment !== undefined) {
      complaint.assignedDepartment = assignedDepartment;
    } else if (!complaint.assignedDepartment) {
      // Auto-assign department based on category
      complaint.assignedDepartment = CATEGORY_TO_DEPT[complaint.category] || '';
    }

    if (adminRemarks !== undefined) complaint.adminRemarks = adminRemarks;

    // Handle resolution image uploads
    if (req.files && req.files.length > 0) {
      const resImages = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
      }));
      complaint.resolutionImages.push(...resImages);
    }

    await complaint.save();

    // Create notification for the complaint owner
    const statusMessages = {
      'In Progress': 'is now being worked on',
      'Under Review': 'is under review by authorities',
      Resolved: 'has been resolved',
      Rejected: 'has been rejected',
      Closed: 'has been closed',
    };

    const notifMessage = statusMessages[status]
      ? `Your complaint ${complaint.complaintId} ${statusMessages[status]}.${adminRemarks ? ' Remark: ' + adminRemarks : ''}`
      : `Your complaint ${complaint.complaintId} status has been updated to '${status}'.`;

    await Notification.create({
      userId: complaint.userId,
      title: `Complaint ${status}`,
      message: notifMessage,
      complaintId: complaint._id,
      complaintRef: complaint.complaintId,
      type: 'status_update',
    });

    await complaint.populate('userId', 'name email');
    await complaint.populate('statusHistory.updatedBy', 'name role');

    return successResponse(res, complaint, 'Complaint status updated');
  } catch (err) {
    next(err);
  }
};

// ─── Users ───────────────────────────────────────────────────────────────────

/**
 * GET /api/admin/users
 * Paginated list of citizens with complaint counts.
 */
export const adminGetUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = { role: 'citizen' };
    if (req.query.search) {
      const re = new RegExp(req.query.search, 'i');
      filter.$or = [{ name: re }, { email: re }];
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    // Attach complaint counts via aggregation
    const userIds = users.map((u) => u._id);
    const countAgg = await Complaint.aggregate([
      { $match: { userId: { $in: userIds }, isActive: true } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    countAgg.forEach((a) => { countMap[a._id.toString()] = a.count; });

    const result = users.map((u) => ({
      ...u,
      complaintCount: countMap[u._id.toString()] || 0,
    }));

    return successResponse(res, result, 'Users fetched', 200, buildPagination(page, limit, total));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/users/:id
 * User detail + their complaints.
 */
export const adminGetUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return errorResponse(res, 'User not found', 404);

    const complaints = await Complaint.find({ userId: user._id, isActive: true })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return successResponse(res, { user, complaints }, 'User detail fetched');
  } catch (err) {
    next(err);
  }
};

// ─── Analytics ───────────────────────────────────────────────────────────────

/**
 * GET /api/admin/analytics
 * Monthly data for charts (12 months).
 */
export const getAnalytics = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 12;
    const since = new Date();
    since.setMonth(since.getMonth() - months);

    const [monthly, byCategory, byPriority] = await Promise.all([
      // Monthly complaints & resolutions
      Complaint.aggregate([
        { $match: { isActive: true, createdAt: { $gte: since } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            submitted: { $sum: 1 },
            resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // By category
      Complaint.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$category',
            total: { $sum: 1 },
            resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          },
        },
        { $sort: { total: -1 } },
      ]),

      // By priority
      Complaint.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return successResponse(res, {
      monthly: monthly.map((m) => ({
        year: m._id.year,
        month: m._id.month,
        submitted: m.submitted,
        resolved: m.resolved,
        pending: m.pending,
      })),
      byCategory: byCategory.map((c) => ({
        category: c._id,
        total: c.total,
        resolved: c.resolved,
      })),
      byPriority: byPriority.map((p) => ({ priority: p._id, count: p.count })),
    });
  } catch (err) {
    next(err);
  }
};
