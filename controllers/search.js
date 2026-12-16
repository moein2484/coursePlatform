import CourseModel from "../models/course.js";

// کاراکترهای خاص regex را بی‌اثر می‌کند تا ورودی کاربر فقط متن ساده باشد (جلوگیری از ReDoS)
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getSearch = async (req, res) => {
  const keyword = req.params.keyword.trim().slice(0, 100);
  if (!keyword) {
    return res.status(422).json({ message: "عبارت جستجو خالی است" });
  }

  const courses = await CourseModel.find({
    name: { $regex: escapeRegex(keyword), $options: "i" },
  });
  return res.status(200).json({ courses });
};
export { getSearch };
