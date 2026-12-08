import multer from 'multer';

/**
 * File memory mein rehti hai, disk pe nahi — wahan se seedha Cloudinary
 * chali jati hai. Render ka free tier restart pe disk saaf kar deta hai,
 * isliye disk pe rakhna bekaar hai.
 */
const storage = multer.memoryStorage();

const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG and WebP images are allowed'));
  },
});

export default upload;
