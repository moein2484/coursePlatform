import checkCourseData from "../validatoors/course.js";
import CourseModel from "../models/course.js";
import checkSession from "../validatoors/session.js";
import SessionsModel from "../models/sessions.js";
import { isValidObjectId } from "mongoose";
import CourseUserModel from "../models/course-user.js";
import CategoryModel from "../models/category.js";
import CommentModel from "../models/comment.js";
import { removeCover, removeVideo } from "../utils/file.js";

// ---------- توابع کمکی ----------

// قیمت نهایی با اعمال درصد تخفیف
const calcFinalPrice = (course) =>
  Math.max(0, Math.round(course.price * (1 - (course.discount ?? 0) / 100)));

// ادمین یا کاربری که در دوره ثبت‌نام کرده به همه‌ی جلسات دسترسی دارد
const hasCourseAccess = async (user, courseId) => {
  if (user.role === "ADMIN") return true;
  return !!(await CourseUserModel.exists({ user: user._id, course: courseId }));
};

// لینک ویدئو فقط برای جلسات رایگان یا کاربری که دسترسی دارد برگردانده می‌شود
const hideLockedVideos = (sessions, hasAccess) =>
  sessions.map((session) => {
    if (hasAccess || session.free) return session;
    const { video, ...rest } = session;
    return rest;
  });

// ---------- کنترلرها ----------

const createCourse = async (req, res) => {
  // بررسی دریافت فایل کاور
  if (!req.file) {
    return res.status(422).json({
      message: "تصویر کاور دوره الزامی است",
    });
  }

  const cover = req.file.filename;

  // ترکیب اطلاعات فرم با نام فایل ذخیره‌شده
  const courseData = {
    ...req.body,
    cover,
  };

  // اعتبارسنجی اطلاعات دوره
  const validData = checkCourseData(courseData);

  if (validData !== true) {
    // فایلی که آپلود شده ولی دوره‌اش ساخته نمی‌شود را پاک می‌کنیم
    await removeCover(cover);
    return res.status(422).json({
      message: "اطلاعات واردشده معتبر نیست",
      errors: validData,
    });
  }

  let newCourse;
  try {
    newCourse = await CourseModel.create({
      ...courseData,
      price: Number(courseData.price),
      discount: Number(courseData.discount),
      creator: req.user._id,
    });
  } catch (err) {
    await removeCover(cover);
    throw err; // به error handler سراسری می‌رود
  }

  // دریافت دوره همراه با اطلاعات سازنده
  const mainCourse = await CourseModel.findById(newCourse._id)
    .populate("creator", "name email")
    .lean();

  return res.status(201).json({
    message: "دوره با موفقیت ساخته شد",
    mainCourse,
  });
};

const createSession = async (req, res) => {
  if (!req.file) {
    return res.status(422).json({
      message: "ویدئو دوره الزامی است",
    });
  }
  const video = req.file.filename;

  const { id } = req.params;
  if (!isValidObjectId(id)) {
    await removeVideo(video);
    return res.status(400).json({
      message: "شناسه دوره معتبر نیست",
    });
  }

  const validSessionData = checkSession(req.body);
  if (validSessionData !== true) {
    await removeVideo(video);
    return res.status(422).json({
      validSessionData,
    });
  }

  const course = await CourseModel.exists({ _id: id });
  if (!course) {
    await removeVideo(video);
    return res.status(404).json({
      message: "دوره موردنظر یافت نشد",
    });
  }

  const { title, time, free } = req.body;
  let newSession;
  try {
    newSession = await SessionsModel.create({
      title,
      time,
      free: Number(free),
      video,
      course: id,
    });
  } catch (err) {
    await removeVideo(video);
    throw err;
  }

  return res.status(201).json({
    message: "این قسمت با موفقیت ساخته شد",
    newSession,
  });
};

const getAllSession = async (req, res) => {
  const allSession = await SessionsModel.find({});
  return res.status(200).json({
    allSession,
  });
};

const getSesssionInfo = async (req, res) => {
  const { href, sessionId } = req.params;
  if (!isValidObjectId(sessionId)) {
    return res.status(400).json({ message: "شناسه جلسه معتبر نیست" });
  }

  const course = await CourseModel.findOne({ href });
  if (!course) {
    return res.status(404).json({ message: "دوره موردنظر یافت نشد" });
  }

  // جلسه باید متعلق به همین دوره باشد
  const session = await SessionsModel.findOne({
    _id: sessionId,
    course: course._id,
  }).lean();
  if (!session) {
    return res.status(404).json({ message: "جلسه موردنظر یافت نشد" });
  }

  const hasAccess = await hasCourseAccess(req.user, course._id);
  if (!session.free && !hasAccess) {
    return res.status(403).json({
      message: "برای مشاهده این جلسه باید در دوره ثبت‌نام کنید",
    });
  }

  const sessions = await SessionsModel.find({ course: course._id }).lean();
  return res.status(200).json({
    session,
    sessions: hideLockedVideos(sessions, hasAccess),
  });
};

const removeSession = async (req, res) => {
  const { sessionId } = req.params;
  if (!isValidObjectId(sessionId)) {
    return res.status(400).json({ message: "شناسه جلسه معتبر نیست" });
  }

  const deletedSession = await SessionsModel.findByIdAndDelete(sessionId);
  if (!deletedSession) {
    return res.status(404).json({
      message: "قسمت مورد نظر یافت نشد",
    });
  }
  await removeVideo(deletedSession.video);

  return res.status(200).json({ message: "قسمت مورد نظر حذف شد" });
};

const registerUserInCourse = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "شناسه دوره معتبر نیست" });
  }

  const course = await CourseModel.findById(id);
  if (!course) {
    return res.status(404).json({ message: "دوره موردنظر یافت نشد" });
  }

  const isAlreadyExist = await CourseUserModel.exists({
    user: req.user._id,
    course: id,
  });
  if (isAlreadyExist) {
    return res.status(409).json({
      message: "شما قبلا ثبت نام کردید",
    });
  }

  // قیمت از دیتابیس محاسبه می‌شود، نه از body (کاربر نباید قیمت را تعیین کند)
  const register = await CourseUserModel.create({
    user: req.user._id,
    course: id,
    price: calcFinalPrice(course),
  });
  return res.status(201).json({
    message: "با موفقیت ثبت نام شدید",
    register,
  });
};

const getCourseByCategory = async (req, res) => {
  const { href } = req.params;
  const category = await CategoryModel.findOne({ href });
  if (!category) {
    return res.status(404).json({
      message: "همچین دسته بندی یافت نشد",
    });
  }
  const courses = await CourseModel.find({ categoryID: category._id });
  return res.status(200).json({
    courses,
  });
};

const getCourseInfo = async (req, res) => {
  const { href } = req.params;
  const courseInfo = await CourseModel.findOne({ href })
    .populate("creator", "name username")
    .populate("categoryID");

  if (!courseInfo) {
    return res.status(404).json({ message: "دوره موردنظر یافت نشد" });
  }

  // فقط کامنت‌های تأییدشده نمایش داده می‌شوند
  const comments = await CommentModel.find({
    course: courseInfo._id,
    isAccept: 1,
  })
    .populate("creator", "name username role")
    .lean();

  // ساخت درخت کامنت‌ها (کامنت اصلی + پاسخ‌ها)
  const commentMap = new Map();
  const rootComments = [];

  for (const comment of comments) {
    commentMap.set(comment._id.toString(), { ...comment, replies: [] });
  }

  for (const comment of commentMap.values()) {
    const parentID = comment.mainCommentID?.toString();

    if (parentID && commentMap.has(parentID)) {
      commentMap.get(parentID).replies.push(comment);
    } else {
      rootComments.push(comment);
    }
  }

  const sessions = await SessionsModel.find({ course: courseInfo._id }).lean();
  const studentsCount = await CourseUserModel.countDocuments({
    course: courseInfo._id,
  });
  // exists در صورت نبودن null برمی‌گرداند؛ find همیشه آرایه (truthy) برمی‌گرداند
  const isUserRegisterToThisCourse = !!(await CourseUserModel.exists({
    course: courseInfo._id,
    user: req.user._id,
  }));
  const hasAccess = isUserRegisterToThisCourse || req.user.role === "ADMIN";

  return res.status(200).json({
    courseInfo,
    comments: rootComments,
    sessions: hideLockedVideos(sessions, hasAccess),
    studentsCount,
    isUserRegisterToThisCourse,
  });
};

const deleteCourse = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      message: "شناسه دوره معتبر نیست",
    });
  }

  const course = await CourseModel.findByIdAndDelete(id);

  if (!course) {
    return res.status(404).json({
      message: "دوره موردنظر یافت نشد",
    });
  }

  // پاک کردن جلسات، کامنت‌ها و فایل‌های مربوط به دوره
  const sessions = await SessionsModel.find({ course: id }).select("video");
  await SessionsModel.deleteMany({ course: id });
  await CommentModel.deleteMany({ course: id });
  await Promise.all([
    removeCover(course.cover),
    ...sessions.map((session) => removeVideo(session.video)),
  ]);

  return res.status(200).json({
    message: "دوره با موفقیت حذف شد",
    course,
  });
};

const getSimilarCourse = async (req, res) => {
  const { href } = req.params;
  const course = await CourseModel.findOne({ href });
  if (!course) {
    return res.status(404).json({ message: "دوره موردنظر یافت نشد" });
  }

  // خود دوره در همان کوئری حذف می‌شود
  const similarCoursesFilter = await CourseModel.find({
    categoryID: course.categoryID,
    _id: { $ne: course._id },
  });
  return res.status(200).json({ similarCoursesFilter });
};

export {
  getSimilarCourse,
  deleteCourse,
  createCourse,
  createSession,
  getAllSession,
  getSesssionInfo,
  removeSession,
  registerUserInCourse,
  getCourseByCategory,
  getCourseInfo,
};
