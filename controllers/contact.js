import { isValidObjectId } from "mongoose";
import ContactModel from "../models/contact.js";

// خطاهای غیرمنتظره به error handler سراسری در app.js می‌روند
const createContact = async (req, res) => {
  const { name, email, body, phone } = req.body ?? {};
  const newContact = await ContactModel.create({
    name,
    email,
    body,
    phone,
    answer: 0,
  });
  return res.status(201).json({ newContact });
};

const getAllContacts = async (req, res) => {
  const contacts = await ContactModel.find();
  return res.status(200).json({ contacts });
};

const removeContacts = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "شناسه پیام معتبر نیست" });
  }

  const contact = await ContactModel.findByIdAndDelete(id);
  if (!contact) {
    return res.status(404).json({ message: "یافت نشد" });
  }
  return res.status(200).json({ message: "با موفقیت حذف شد" });
};

export { createContact, getAllContacts, removeContacts };
