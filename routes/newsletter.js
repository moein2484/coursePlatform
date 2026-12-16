import express from "express";
import authMiddleware from "../middlewares/auth.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";
import { createNewsLetters, getAllNewsLetters } from "../controllers/newsletter.js";
const newsletterRouter = express.Router();
newsletterRouter
  .route("/")
  .get(authMiddleware, isAdminMiddleware, getAllNewsLetters)
  .post(createNewsLetters);

export default newsletterRouter;
