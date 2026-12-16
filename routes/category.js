import express from "express";
import authMiddleware from "../middlewares/auth.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";
import {
  createCategory,
  getAllCategory,
  removeCategory,
  updateCategory,
} from "../controllers/category.js";

const categoryRouter = express?.Router();
categoryRouter
  ?.route("/")
  .post(authMiddleware, isAdminMiddleware, createCategory)
  ?.get(getAllCategory);
categoryRouter
  ?.route("/:id")
  .delete(authMiddleware, isAdminMiddleware, removeCategory)
  ?.patch(authMiddleware, isAdminMiddleware, updateCategory);

export default categoryRouter;
