import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    course: {
      type: mongoose.Types.ObjectId,
      ref: "Course",
    },
    price: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);
// هر کاربر فقط یک بار می‌تواند در هر دوره ثبت‌نام کند (حتی اگر دو درخواست همزمان برسد)
schema.index({ user: 1, course: 1 }, { unique: true });

const CourseUserModel = mongoose.model("CourseUser", schema);
export default CourseUserModel;
