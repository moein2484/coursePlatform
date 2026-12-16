import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);
const BanPhoneModel = mongoose?.model("BanPhone", schema);
export default BanPhoneModel;
