import express from "express";
import { createNotification ,getAllNotifications } from "../controllers/notification.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";
import authMiddleware from "../middlewares/auth.js";

const notificationRouter = express.Router();

notificationRouter
  .route("/")
  .post(authMiddleware, isAdminMiddleware, createNotification).get(authMiddleware, isAdminMiddleware, getAllNotifications)

// notificationRouter
//   .route("/:adminID")
//   .get(authMiddleware, isAdminMiddleware, getNotificationAdmin);

// notificationRouter
//   .route("/:id/see")
//   .put(authMiddleware, isAdminMiddleware, seeNotification);

export default notificationRouter;
