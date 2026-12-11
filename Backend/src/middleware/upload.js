import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import env from '../utils/env.js';
import ApiError from '../utils/ApiError.js';
import db from '../config/db.js';

const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

fs.mkdirSync(env.uploads.dir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: env.uploads.dir,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXTENSIONS[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) return cb(null, true);
    cb(ApiError.validation({ image: 'Alleen jpg, png of webp toegestaan' }));
  },
});

// Wraps multer so its errors use the contract shape
export function uploadImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // multer's own messages are English: only one file, field "image"
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'Afbeelding mag maximaal 5 MB zijn' : 'Upload één afbeelding';
      return next(ApiError.validation({ image: message }));
    }
    if (err) return next(err);
    if (!req.file) return next(ApiError.validation({ image: 'Afbeelding is verplicht' }));
    next();
  });
}

export const imageUrl = (filename) => `/api/uploads/${filename}`;

export function removeImageFile(url) {
  const file = path.join(env.uploads.dir, path.basename(url));
  fs.rm(file, { force: true }, () => {});
}

// User photos: only the owner or an admin
export async function canSeeUpload(req, res, next) {
  const url = imageUrl(path.basename(req.path));
  const owner = await db.get('SELECT id FROM users WHERE photo = ?', url);
  if (owner && owner.id !== req.user.id && req.user.role !== 'admin') {
    throw new ApiError('FORBIDDEN', 'Geen toegang');
  }
  next();
}
