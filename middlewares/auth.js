import UserModel from "../models/user.js";
import BanPhoneModel from "../models/ban-phone.js";
import { verifyToken } from "../utils/auth.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "توکن احراز هویت ارسال نشده است",
      });
    }

    const token = authHeader.split(" ")[1];

    // بررسی اعتبار توکن
    const tokenPayload = await verifyToken(token);

    if (!tokenPayload?.id) {
      return res.status(401).json({
        message: "توکن معتبر نیست",
      });
    }

    // دریافت کاربر بدون فیلد password
    const user = await UserModel.findById(tokenPayload.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "کاربر موردنظر پیدا نشد",
      });
    }

    // کاربری که بعد از گرفتن توکن بن شده هم نباید دسترسی داشته باشد
    const isBanned = await BanPhoneModel.exists({ phone: user.phone });
    if (isBanned) {
      return res.status(403).json({
        message: "حساب کاربری شما مسدود شده است",
      });
    }

    req.user = user;
  } catch (err) {
    return res.status(401).json({
      message: "احراز هویت ناموفق بود",
    });
  }

  // next بیرون از try است تا خطای کنترلرهای بعدی به اشتباه 401 برنگرداند
  next();
};

export default authMiddleware;
