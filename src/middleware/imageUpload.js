import multer from 'multer';
import { isConfigured, uploadImage, deleteImages } from '../config/cloudinary.js';

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_FILES = 101; // parent + up to 100 parts

// Files stay in memory only for the duration of the request; nothing touches disk.
const multipart = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: MAX_FILES },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    const err = new Error(`"${file.originalname}" is not an image.`);
    err.status = 400;
    cb(err);
  },
});

/**
 * Accepts either plain JSON or multipart/form-data with:
 *   data              JSON string of the connector
 *   image:parent      optional image file for the parent connector
 *   image:part:<i>    optional image file for parts[i]
 * Sets req.body to the connector and req.images to [{ target, buffer }].
 */
export function parseConnectorRequest(req, res, next) {
  if (!req.is('multipart/form-data')) {
    req.images = [];
    return next();
  }
  multipart.any()(req, res, (err) => {
    if (err) return next(err);
    try {
      req.body = JSON.parse(req.body?.data ?? '{}');
    } catch {
      return res.status(400).json({ message: 'Field "data" must be valid JSON.' });
    }
    req.images = [];
    for (const file of req.files ?? []) {
      const m = /^image:(parent|part:(\d+))$/.exec(file.fieldname);
      if (!m) return res.status(400).json({ message: `Unexpected file field "${file.fieldname}".` });
      req.images.push({ target: m[2] === undefined ? 'parent' : Number(m[2]), buffer: file.buffer });
    }
    next();
  });
}

/**
 * Validates the connector, uploads its new images to Cloudinary in parallel,
 * then saves. Nothing is uploaded if the data is invalid, and uploaded images
 * are deleted again if anything after the upload fails.
 */
export async function saveWithImages(doc, images) {
  for (const { target } of images) {
    if (target !== 'parent' && !doc.parts[target]) {
      const e = new Error(`Image sent for part ${target + 1}, which does not exist.`);
      e.status = 400;
      throw e;
    }
  }
  const invalid = doc.validateSync();
  if (invalid) throw invalid;
  if (!images.length) return doc.save();
  if (!isConfigured()) {
    const e = new Error('Image uploads are not configured on the server.');
    e.status = 503;
    throw e;
  }

  const results = await Promise.allSettled(images.map((img) => uploadImage(img.buffer)));
  const uploaded = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) {
    deleteImages(uploaded);
    const e = new Error(`Image upload failed: ${failed.reason?.message ?? failed.reason}`);
    e.status = 502;
    throw e;
  }

  images.forEach((img, i) => {
    const id = results[i].value;
    if (img.target === 'parent') doc.image = id;
    else doc.parts[img.target].image = id;
  });

  try {
    return await doc.save();
  } catch (err) {
    deleteImages(uploaded);
    throw err;
  }
}
