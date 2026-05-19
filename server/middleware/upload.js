const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED_IMAGE_TYPES = /jpeg|jpg|png|gif|webp/;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DOC_SIZE = 10 * 1024 * 1024;

const avatarDir = path.join(__dirname, '..', 'uploads', 'avatars');
const coverDir = path.join(__dirname, '..', 'uploads', 'covers');
[avatarDir, coverDir].forEach(dir => fs.mkdirSync(dir, { recursive: true }));

const imageFilter = (req, file, cb) => {
  const ext = ALLOWED_IMAGE_TYPES.test(path.extname(file.originalname).toLowerCase());
  const mime = ALLOWED_IMAGE_TYPES.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error('Only JPEG, PNG, GIF, and WebP images are allowed.'));
};

const createDiskStorage = (dest) => multer.diskStorage({
  destination: (req, file, cb) => cb(null, dest),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${req.user._id}${ext}`);
  },
});

const handleUploadError = (uploadMiddleware) => (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ success: false, message: 'File is too large.' });
      return res.status(400).json({ success: false, message: err.message });
    }
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
};

const uploadAvatar = handleUploadError(
  multer({ storage: createDiskStorage(avatarDir), fileFilter: imageFilter, limits: { fileSize: MAX_IMAGE_SIZE } }).single('avatar')
);
const uploadCover = handleUploadError(
  multer({ storage: createDiskStorage(coverDir), fileFilter: imageFilter, limits: { fileSize: MAX_IMAGE_SIZE } }).single('cover')
);
const uploadPostMedia = handleUploadError(
  multer({ storage: multer.memoryStorage(), fileFilter: imageFilter, limits: { fileSize: MAX_IMAGE_SIZE, files: 4 } }).array('media', 4)
);
const uploadChatMedia = handleUploadError(
  multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_DOC_SIZE } }).single('file')
);

module.exports = { uploadAvatar, uploadCover, uploadPostMedia, uploadChatMedia };
