import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  href: {
    type: String,
    required: true,
  },
});
const CategoryModel = mongoose.model("category", schema);
export default CategoryModel;
