import express from "express";
import {
  getAllUsers,
  banUser,
  deleteUser,
  changeRoleUser,
  updateUser,
} from "../controllers/users.js";
import authMiddleware from "../middlewares/auth.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";

const usersRouter = express?.Router();
usersRouter.post("/ban/:id", authMiddleware, isAdminMiddleware, banUser);
usersRouter
  .route("/")
  .get(authMiddleware, isAdminMiddleware, getAllUsers)
  .put(authMiddleware, updateUser);
usersRouter.delete("/:id", authMiddleware, isAdminMiddleware, deleteUser);
usersRouter.put("/role/:id", authMiddleware, isAdminMiddleware, changeRoleUser);
export default usersRouter;
