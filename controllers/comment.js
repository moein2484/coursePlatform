import { isValidObjectId } from "mongoose";
import CommentModel from "../models/comment.js";
import CourseModel from "../models/course.js";
import checkCommentData from "../validatoors/comment.js";

const createComment = async (req, res) => {
  const { body, score, courseId } = req.body ?? {};
  if (!isValidObjectId(courseId)) {
    return res.status(400).json({
      message: "شناسه دوره معتبر نیست",
    });
  }
  const validCommentData = checkCommentData(req.body);
  if (validCommentData !== true) {
    return res.status(422).json({ validCommentData });
  }

  const course = await CourseModel.exists({ _id: courseId });
  if (!course) {
    return res.status(404).json({ message: "دوره موردنظر یافت نشد" });
  }

  const newComment = await CommentModel.create({
    body,
    course: courseId,
    creator: req.user._id,
    score,
    isAnswer: 0,
    isAccept: 0,
  });
  return res.status(201).json({
    message: "نظر با موفقیت ثبت شد",
    newComment,
  });
};

const deleteComment = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      message: "شناسه نظر معتبر نیست",
    });
  }
  const comment = await CommentModel.findByIdAndDelete(id);
  if (!comment) {
    return res.status(404).json({
      message: "نظر موردنظر یافت نشد",
    });
  }

  return res.status(200).json({
    message: "نظر با موفقیت حذف شد",
    comment,
  });
};

// تأیید و رد کامنت فقط در مقدار isAccept فرق دارند
const setCommentAccept = (isAccept) => async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      message: "شناسه نظر معتبر نیست",
    });
  }

  const comment = await CommentModel.findByIdAndUpdate(
    id,
    { isAccept },
    { new: true },
  );

  if (!comment) {
    return res.status(404).json({
      message: "نظر موردنظر یافت نشد",
    });
  }

  return res.status(200).json({
    message: "کامنت با موفقیت آپدیت شد",
    comment,
  });
};

const acceptComment = setCommentAccept(1);
const rejectComment = setCommentAccept(0);

const answerComment = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      message: "شناسه نظر معتبر نیست",
    });
  }

  const { body } = req.body ?? {};
  const validCommentData = checkCommentData({ body });
  if (validCommentData !== true) {
    return res.status(422).json({ validCommentData });
  }

  // با پاسخ ادمین، کامنت اصلی هم تأیید می‌شود
  const acceptedComment = await CommentModel.findByIdAndUpdate(id, {
    isAccept: 1,
  });

  if (!acceptedComment) {
    return res.status(404).json({
      message: "کامنت مورد نظر یافت نشد",
    });
  }

  const answeredComment = await CommentModel.create({
    body,
    course: acceptedComment.course,
    creator: req.user._id,
    isAnswer: 1,
    isAccept: 1, // 1 => show as public
    mainCommentID: id,
  });

  return res.status(201).json(answeredComment);
};

export {
  createComment,
  deleteComment,
  acceptComment,
  rejectComment,
  answerComment,
};
