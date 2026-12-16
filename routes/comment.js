import express from "express";
import {
  acceptComment,
  createComment,
  deleteComment,
  rejectComment,
  answerComment
} from "../controllers/comment.js";
import authMiddleware from "../middlewares/auth.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";

const commentRouter = express.Router();
commentRouter?.route("/")?.post(authMiddleware, createComment);
commentRouter
  ?.route("/:id")
  ?.delete(authMiddleware, isAdminMiddleware, deleteComment);
commentRouter
  ?.route("/:id/accept")
  ?.put(authMiddleware, isAdminMiddleware, acceptComment);
commentRouter
  ?.route("/:id/reject")
  ?.put(authMiddleware, isAdminMiddleware, rejectComment);
commentRouter
  ?.route("/:id/answer")
  ?.post(authMiddleware, isAdminMiddleware, answerComment);
export default commentRouter;
