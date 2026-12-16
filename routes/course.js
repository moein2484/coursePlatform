import express from "express";
import {
  createCourse,
  createSession,
  getAllSession,
  getSesssionInfo,
  removeSession,
  registerUserInCourse,
  getCourseByCategory,
  getCourseInfo,
  deleteCourse,
  getSimilarCourse,
} from "../controllers/course.js";

import uploader, { videoUploader } from "../utils/uploader.js";
import authMiddleware from "../middlewares/auth.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";

const courseRouter = express.Router();

// نکته: آپلودر بعد از auth و isAdmin می‌آید تا کاربر ناشناس نتواند فایل روی سرور بنویسد
courseRouter
  .route("/")
  .post(authMiddleware, isAdminMiddleware, uploader.single("cover"), createCourse);
courseRouter
  .route("/session/:id")
  .post(
    authMiddleware,
    isAdminMiddleware,
    videoUploader.single("video"),
    createSession,
  );
courseRouter
  .route("/session")
  .get(authMiddleware, isAdminMiddleware, getAllSession);
courseRouter
  .route("/session/:sessionId")
  .delete(authMiddleware, isAdminMiddleware, removeSession);
courseRouter
  .route("/category/:href")
  .get(authMiddleware, getCourseByCategory);
courseRouter
  .route("/register/:id")
  .post(authMiddleware, registerUserInCourse);
courseRouter.route("/:href").get(authMiddleware, getCourseInfo);
courseRouter.route("/:href/similar").get(authMiddleware, getSimilarCourse);
courseRouter
  .route("/:id")
  .delete(authMiddleware, isAdminMiddleware, deleteCourse);
// دسترسی به جلسه داخل کنترلر بررسی می‌شود (رایگان / ثبت‌نام‌شده / ادمین)
courseRouter.route("/:href/:sessionId").get(authMiddleware, getSesssionInfo);

export default courseRouter;
