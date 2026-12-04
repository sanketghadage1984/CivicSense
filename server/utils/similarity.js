import Complaint from '../models/Complaint.js';

const NEARBY_RADIUS_METERS = 500;
const MAX_SIMILAR_RESULTS = 5;

/**
 * Find complaints that are geographically nearby AND in the same category.
 * Uses MongoDB $nearSphere for spatial querying (requires 2dsphere index on `location`).
 *
 * @param {string} category - The complaint category
 * @param {number} lat - Latitude of the new complaint
 * @param {number} lng - Longitude of the new complaint
 * @param {string} [title] - Title for text similarity hint (informational)
 * @param {string} [description] - Description (informational, not used in DB query)
 * @returns {Promise<Array>} Array of nearby complaint objects (max 5), each with a `distance` field
 */
export const findSimilarComplaints = async (category, lat, lng, title = '', description = '') => {
  if (!category || lat == null || lng == null) return [];

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (isNaN(latitude) || isNaN(longitude)) return [];

  try {
    // Use $geoNear via aggregation for distance information
    const pipeline = [
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'distance',
          maxDistance: NEARBY_RADIUS_METERS,
          spherical: true,
          query: {
            category,
            isActive: true,
            status: { $nin: ['Rejected', 'Closed'] },
          },
        },
      },
      { $limit: MAX_SIMILAR_RESULTS },
      {
        $project: {
          complaintId: 1,
          title: 1,
          category: 1,
          status: 1,
          locationName: 1,
          distance: { $round: ['$distance', 0] },
          createdAt: 1,
        },
      },
    ];

    const nearby = await Complaint.aggregate(pipeline);
    return nearby;
  } catch (err) {
    // Fall back to simple category query if geospatial fails (e.g. no valid coordinates)
    console.error('[similarity] $geoNear failed, falling back:', err.message);

    const fallback = await Complaint.find({
      category,
      isActive: true,
      status: { $nin: ['Rejected', 'Closed'] },
    })
      .select('complaintId title category status locationName createdAt')
      .limit(MAX_SIMILAR_RESULTS)
      .lean();

    return fallback.map((c) => ({ ...c, distance: null }));
  }
};
