import { v2 as cloudinary } from 'cloudinary';

// Images are stored in Cloudinary. They are uploaded by the backend only when a
// connector is saved. MongoDB keeps only each image's public ID
// (e.g. "connector-hub/k3j2h1"); the frontend builds the delivery URL from it.

export const IMAGE_FOLDER = process.env.CLOUDINARY_FOLDER || 'connector-hub';
export const ALLOWED_FORMATS = 'jpg,jpeg,png,webp,gif,avif,heic';

const ID_PATTERN = new RegExp(`^${IMAGE_FOLDER}/[A-Za-z0-9_-]+$`);

export function isConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
  );
}

export function configureCloudinary() {
  if (!isConfigured()) {
    console.warn('Cloudinary is not configured: image uploads are disabled (set CLOUDINARY_* in .env).');
    return;
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function isValidImageId(id) {
  return typeof id === 'string' && ID_PATTERN.test(id);
}

/** Uploads one image buffer to Cloudinary and returns its public ID. */
export function uploadImage(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: IMAGE_FOLDER, resource_type: 'image', allowed_formats: ALLOWED_FORMATS.split(','), timeout: 60000 },
      (err, result) => (err ? reject(err) : resolve(result.public_id))
    );
    stream.end(buffer);
  });
}

/** Deletes images from Cloudinary. Best effort: failures are logged, never thrown. */
export async function deleteImages(ids) {
  const list = [...new Set(ids)].filter(isValidImageId);
  if (!list.length || !isConfigured()) return;
  try {
    await cloudinary.api.delete_resources(list, { resource_type: 'image', type: 'upload' });
  } catch (err) {
    console.error('Could not delete images from Cloudinary:', err.message ?? err);
  }
}

/** All image IDs used by a connector and its parts. */
export function imageIdsOf(connector) {
  return [connector?.image, ...(connector?.parts ?? []).map((p) => p.image)].filter(Boolean);
}
