import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import { Request } from 'express';

// Configure local storage first (always active as main or fallback)
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

export const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only images (jpg, jpeg, png, gif, webp) are allowed!'));
  }
};

export const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter
});

// Configure Cloudinary (if credentials are provided)
const isCloudinaryConfigured = () => {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

/**
 * Helper to upload a locally saved file to Cloudinary and delete the local file.
 * If Cloudinary is not configured, it returns the local static URL.
 */
export const uploadToCloudinaryOrLocal = async (file: Express.Multer.File, req: Request): Promise<string> => {
  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'trading-journal'
      });
      // Delete local file after upload
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.error('Failed to delete local temp file:', err);
      }
      return result.secure_url;
    } catch (error) {
      console.error('Cloudinary upload failed, falling back to local file:', error);
      // Fallback: return local file serving URL
      return getLocalFileUrl(file, req);
    }
  }

  // Cloudinary not configured: serve locally
  return getLocalFileUrl(file, req);
};

const getLocalFileUrl = (file: Express.Multer.File, req: Request): string => {
  const protocol = req.protocol;
  const host = req.get('host');
  // Express serves static files from /uploads
  return `${protocol}://${host}/uploads/${file.filename}`;
};
