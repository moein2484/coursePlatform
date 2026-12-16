import fs from "fs/promises";
import path from "path";

const coversDir = path.join(process.cwd(), "public", "courses", "covers");
const videosDir = path.join(process.cwd(), "public", "courses", "videos");

// حذف فایل بدون پرتاب خطا (اگر فایل وجود نداشت مشکلی نیست)
const removeFile = async (dir, fileName) => {
  if (!fileName) return;
  try {
    // basename جلوی حذف فایل خارج از پوشه (مثل ../../) را می‌گیرد
    await fs.unlink(path.join(dir, path.basename(fileName)));
  } catch {
    // فایل از قبل وجود نداشته
  }
};

const removeCover = (fileName) => removeFile(coversDir, fileName);
const removeVideo = (fileName) => removeFile(videosDir, fileName);

export { removeCover, removeVideo };
