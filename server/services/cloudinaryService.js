import cloudinary from '../config/cloudinary.js';

/**
 * Delete a single image from Cloudinary by its public ID.
 * @param {string} publicId
 * @returns {Promise<object>} Cloudinary deletion result
 */
export const deleteImage = async (publicId) => {
  if (!publicId) return null;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (err) {
    console.error(`[Cloudinary] Failed to delete image ${publicId}:`, err.message);
    throw err;
  }
};

/**
 * Delete multiple images from Cloudinary.
 * @param {Array<{publicId: string}>} images
 */
export const deleteImages = async (images = []) => {
  const deletions = images
    .filter((img) => img && img.publicId)
    .map((img) => deleteImage(img.publicId));
  return Promise.allSettled(deletions);
};

/**
 * Extract Cloudinary public ID from a Cloudinary URL.
 * @param {string} url
 * @returns {string|null}
 */
export const extractPublicId = (url) => {
  if (!url) return null;
  try {
    // URL pattern: .../upload/v<version>/<publicId>.<ext>
    const parts = url.split('/upload/');
    if (parts.length < 2) return null;
    const withVersion = parts[1]; // e.g. "v1234567890/civicsense/complaints/abc.jpg"
    const withoutVersion = withVersion.replace(/^v\d+\//, '');
    // Remove extension
    const publicId = withoutVersion.replace(/\.[^.]+$/, '');
    return publicId;
  } catch {
    return null;
  }
};
