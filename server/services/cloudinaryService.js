const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

const uploadFromBuffer = (buffer, folder, options = {}) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: `skillswap/${folder}`, resource_type: 'auto', ...options },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    Readable.from(buffer).pipe(uploadStream);
  });

const deleteImage = async (publicId) => {
  if (!publicId) return;
  return cloudinary.uploader.destroy(publicId);
};

const uploadAvatar = (buffer) =>
  uploadFromBuffer(buffer, 'avatars', {
    width: 400, height: 400, crop: 'fill', gravity: 'face',
    quality: 'auto', fetch_format: 'auto',
  });

const uploadCover = (buffer) =>
  uploadFromBuffer(buffer, 'covers', {
    width: 1200, height: 400, crop: 'fill',
    quality: 'auto', fetch_format: 'auto',
  });

const uploadPostMedia = (buffer) =>
  uploadFromBuffer(buffer, 'posts', {
    quality: 'auto', fetch_format: 'auto',
  });

const uploadChatFile = (buffer, originalName) =>
  uploadFromBuffer(buffer, 'chat', {
    use_filename: true, unique_filename: false,
    public_id: `${Date.now()}_${originalName}`,
  });

module.exports = { uploadAvatar, uploadCover, uploadPostMedia, uploadChatFile, deleteImage };
