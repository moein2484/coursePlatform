import express from "express";
import path from "path";
import multer from "multer";
import bodyParser from "body-parser";
import cors from "cors";
import { fileURLToPath } from "url";
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import categoryRouter from "./routes/category.js";
import courseRouter from "./routes/course.js";
import commentRouter from "./routes/comment.js";
import ContactRouter from "./routes/contact.js";
import newsletterRouter from "./routes/newsletter.js";
import searchRouter from "./routes/search.js";
import notificationRouter from "./routes/notification.js";

const app = express();
export default app;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(
  "/courses/covers",
  express.static(path.join(__dirname, "public", "courses", "covers")),
);
// نام ویدئوها تصادفی (UUID) است و فقط به کاربری که اجازه‌ی دیدن جلسه را دارد برگردانده می‌شود
app.use(
  "/courses/videos",
  express.static(path.join(__dirname, "public", "courses", "videos")),
);
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use("/auth", authRouter);
app.use("/user", usersRouter);
app.use("/category", categoryRouter);
app.use("/course", courseRouter);
app.use("/comment", commentRouter);
app.use("/contact", ContactRouter);
app.use("/newsletters", newsletterRouter);
app.use("/search", searchRouter);
app.use("/notification", notificationRouter);

// مسیری که پیدا نشد
app.use((req, res) => {
  return res.status(404).json({ message: "مسیر موردنظر یافت نشد" });
});

// مدیریت خطای سراسری
// Express 5 خطاهای توابع async را خودش به اینجا می‌فرستد، پس نیازی به try/catch تکراری نیست
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "حجم فایل بیش از حد مجاز است"
        : "خطا در آپلود فایل";
    return res.status(400).json({ message });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON ارسال‌شده معتبر نیست" });
  }

  if (err.name === "ValidationError") {
    return res.status(422).json({
      message: "اطلاعات واردشده معتبر نیست",
      errors: Object.values(err.errors).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "شناسه‌ی ارسال‌شده معتبر نیست" });
  }

  // خطای کلید تکراری (unique index)
  if (err.code === 11000) {
    return res.status(409).json({ message: "این اطلاعات قبلاً ثبت شده است" });
  }

  // خطاهایی که خودمان status برایشان گذاشته‌ایم (مثل نوع فایل نامعتبر)
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  // جزئیات خطا فقط در سرور لاگ می‌شود و به کاربر نمی‌رسد
  console.error(err);
  return res.status(500).json({ message: "خطا در ارتباط با سرور" });
});
