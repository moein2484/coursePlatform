import mongoose from "mongoose";

const schema = mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const NewsLetterModel = mongoose.model("NewsLetter", schema);
export default NewsLetterModel
