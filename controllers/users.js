import BanPhoneModel from "../models/ban-phone.js";
import UserModel from "../models/user.js";
import { isValidObjectId } from "mongoose";
import { hashPassword } from "../utils/auth.js";
import checkUpdateUser from "../validatoors/updateUser.js";

const banUser = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "شناسه کاربر معتبر نیست" });
  }

  const user = await UserModel.findById(id);
  if (!user) {
    return res.status(404).json({ message: "کاربر پیدا نشد" });
  }
  if (user._id.equals(req.user._id)) {
    return res.status(400).json({ message: "نمی‌توانید خودتان را مسدود کنید" });
  }

  const userBan = await BanPhoneModel.findOne({ phone: user.phone });
  if (userBan) {
    return res.status(409).json({ message: "کاربر از قبل مسدود شده است" });
  }

  await BanPhoneModel.create({ phone: user.phone });
  return res.status(201).json({ message: "کاربر با موفقیت مسدود شد" });
};

const getAllUsers = async (req, res) => {
  const users = await UserModel.find({}).select("-password");
  return res.status(200).json({
    users,
  });
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      message: "شناسه کاربر معتبر نیست",
    });
  }

  // deleteOne همیشه یک شیء برمی‌گرداند؛ findByIdAndDelete اگر چیزی پیدا نکند null می‌دهد
  const removedUser = await UserModel.findByIdAndDelete(id);
  if (!removedUser) {
    return res.status(404).json({
      message: "کاربر پیدا نشد",
    });
  }
  return res.status(200).json({
    message: "کاربر با موفقیت حذف شد",
  });
};

const changeRoleUser = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      message: "شناسه کاربر معتبر نیست",
    });
  }

  const user = await UserModel.findById(id);

  if (!user) {
    return res.status(404).json({
      message: "کاربر پیدا نشد",
    });
  }

  const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";

  await UserModel.findByIdAndUpdate(id, { role: newRole });

  return res.status(200).json({
    message: "نقش کاربر با موفقیت تغییر کرد",
    role: newRole,
  });
};

const updateUser = async (req, res) => {
  const body = req.body ?? {};

  // فیلد role در اسکیما نیست و با $$strict رد می‌شود
  const validationResult = checkUpdateUser(body);
  if (validationResult !== true) {
    return res.status(422).json(validationResult);
  }

  const { username, name, email, password, phone } = body;

  // نام کاربری یا ایمیل جدید نباید متعلق به کاربر دیگری باشد
  if (username || email) {
    const conditions = [];
    if (username) conditions.push({ username });
    if (email) conditions.push({ email });
    const duplicateUser = await UserModel.findOne({
      _id: { $ne: req.user._id },
      $or: conditions,
    });
    if (duplicateUser) {
      return res.status(409).json({
        message: "نام کاربری یا ایمیل از قبل وجود دارد",
      });
    }
  }

  const updateData = { username, name, email, phone };
  if (password) {
    updateData.password = await hashPassword(password);
  }
  Object.keys(updateData).forEach((key) => {
    if (updateData[key] === undefined) {
      delete updateData[key];
    }
  });

  const user = await UserModel.findByIdAndUpdate(req.user._id, updateData, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!user) {
    return res.status(404).json({
      message: "کاربر پیدا نشد",
    });
  }
  return res.status(200).json(user);
};

export { banUser, getAllUsers, deleteUser, changeRoleUser, updateUser };
