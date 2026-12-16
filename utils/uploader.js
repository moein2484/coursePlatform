import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

// نام فایل تصادفی + پسوند اصلی
const randomFileName = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  cb(null, `${randomUUID()}${ext}`);
};

// بررسی نوع فایل قبل از ذخیره روی دیسک
// status=422 باعث می‌شود error handler سراسری پاسخ درست برگرداند
const createFileFilter = (validMimeTypes, message) => (req, file, cb) => {
  if (!validMimeTypes.includes(file.mimetype)) {
    const error = new Error(message);
    error.status = 422;
    return cb(error);
  }
  cb(null, true);
};

// Uploader عکس‌ها
const uploader = multer({
  storage: multer.diskStorage({
    destination: path.join(process.cwd(), "public", "courses", "covers"),
    filename: randomFileName,
  }),
  fileFilter: createFileFilter(
    ["image/jpeg", "image/png"],
    "فقط تصاویر JPG و PNG مجاز هستند",
  ),
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB
  },
});

// Uploader ویدئوها
const videoUploader = multer({
  storage: multer.diskStorage({
    destination: path.join(process.cwd(), "public", "courses", "videos"),
    filename: randomFileName,
  }),
  fileFilter: createFileFilter(
    ["video/mp4", "video/webm", "video/quicktime"],
    "فقط ویدئوهای MP4، WebM و MOV مجاز هستند",
  ),
  limits: {
    fileSize: 1024 * 1024 * 1024, // 1GB
  },
});

export { videoUploader };
export default uploader;
