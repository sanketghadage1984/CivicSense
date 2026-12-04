import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import path from 'path';
import fs from 'fs';
import cloudinary from '../config/cloudinary.js';

const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name' &&
    process.env.CLOUDINARY_API_KEY !== 'your-api-key'
);

const CLOUDINARY_ROOT_FOLDER = (process.env.CLOUDINARY_FOLDER || 'project-two').replace(/^\/+|\/+$/g, '');

/**
 * Creates storage engine: uses Cloudinary when credentials exist,
 * falls back to local disk storage for seamless local development.
 */
const buildStorage = (folder) => {
  if (isCloudinaryConfigured) {
    return new CloudinaryStorage({
      cloudinary,
      params: {
        folder: `${CLOUDINARY_ROOT_FOLDER}/${folder}`,
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 1280, height: 960, crop: 'limit', quality: 'auto' }],
      },
    });
  }

  // Local disk fallback
  const uploadDir = path.resolve('uploads', folder);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || '.jpg';
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${folder}-${uniqueSuffix}${ext}`);
    },
  });
};

/** Rejects files that are not images */
const imageFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpg, jpeg, png, webp) are allowed'), false);
  }
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

/**
 * uploadImages — up to 5 complaint images, 5 MB each.
 * Field name: "images"
 */
export const uploadImages = multer({
  storage: buildStorage('complaints'),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: imageFileFilter,
}).array('images', 5);

/**
 * uploadResolutionImages — up to 3 resolution images, 5 MB each.
 * Field name: "resolutionImages"
 */
export const uploadResolutionImages = multer({
  storage: buildStorage('resolutions'),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: imageFileFilter,
}).array('resolutionImages', 3);

/**
 * uploadAvatar — single avatar image.
 * Field name: "avatar"
 */
export const uploadAvatar = multer({
  storage: buildStorage('avatars'),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: imageFileFilter,
}).single('avatar');

/**
 * Multer error handler middleware — wraps multer errors in a consistent JSON response.
 */
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum allowed size is 5MB per image.',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded.',
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }

  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  next();
};

export { isCloudinaryConfigured };
