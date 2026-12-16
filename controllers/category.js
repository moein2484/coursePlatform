import CategoryModel from "../models/category.js";
import checkCategory, { checkCategoryUpdate } from "../validatoors/category.js";
import { isValidObjectId } from "mongoose";

const createCategory = async (req, res) => {
  const validCategory = checkCategory(req.body ?? {});
  if (validCategory !== true) {
    return res.status(422).json(validCategory);
  }
  const { title, href } = req.body;
  const createCategory = await CategoryModel.create({
    title,
    href,
  });
  return res.status(201).json({
    message: "دسته بندی جدید با موفقیت ساخته شد",
    createCategory,
  });
};

const getAllCategory = async (req, res) => {
  const categoryes = await CategoryModel.find({});
  return res.status(200).json({ categoryes });
};

const removeCategory = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(422).json({ message: "آیدی دسته‌بندی نامعتبر است" });
  }
  const deletedCategory = await CategoryModel.findByIdAndDelete(id);
  // قبلاً اگر دسته‌بندی پیدا نمی‌شد هیچ پاسخی ارسال نمی‌شد و درخواست معلق می‌ماند
  if (!deletedCategory) {
    return res.status(404).json({ message: "دسته‌بندی پیدا نشد" });
  }
  return res.status(200).json({ message: "دسته بندی با موفقیت حذف شد" });
};

const updateCategory = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(422).json({
      message: "آیدی دسته‌بندی نامعتبر است",
    });
  }

  const body = req.body ?? {};
  const validationResult = checkCategoryUpdate(body);
  if (validationResult !== true) {
    return res.status(422).json(validationResult);
  }

  const { title, href } = body;
  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (href !== undefined) updateData.href = href;

  if (Object.keys(updateData).length === 0) {
    return res.status(422).json({
      message: "حداقل یکی از فیلدهای title یا href را ارسال کنید",
    });
  }

  const category = await CategoryModel.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return res.status(404).json({
      message: "دسته‌بندی پیدا نشد",
    });
  }

  return res.status(200).json(category);
};

export { createCategory, getAllCategory, removeCategory, updateCategory };
