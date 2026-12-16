import express from "express";
import { getAllContacts, createContact, removeContacts } from "../controllers/contact.js";
import authMiddleware from "../middlewares/auth.js";
import isAdminMiddleware from "../middlewares/isAdmin.js";

const ContactRouter = express.Router();

ContactRouter.route("/")
  .get(authMiddleware, isAdminMiddleware, getAllContacts)
  .post(createContact);

ContactRouter.route("/:id").delete(
  authMiddleware,
  isAdminMiddleware,
  removeContacts,
);

// ContactRouter.route("/answer").post(
//   authMiddleware,
//   isAdminMiddleware,
//   answerContact,
// );

export default ContactRouter;
