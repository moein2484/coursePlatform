import mongoose from "mongoose";
const schema = mongoose.Schema(
  {
    title: {
      type: "String",
      required: true,
    },
    time: {
      type: "String",
      required: true,
    },
    free: {
      type: Number,
      required: true,
    },
    video: {
      type: "String",
      required: true,
    },
    course: {
      type: mongoose.Types.ObjectId,
      ref: "Course",
    },
  },
  { timestamps: true },
);
const SessionsModel = mongoose.model("Session", schema);
export default SessionsModel
