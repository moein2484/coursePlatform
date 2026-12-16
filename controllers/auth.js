import UserModel from "../models/user.js";
import checkRegister from "../validatoors/register.js";
import { generateToken, hashPassword, verifyPassword } from "../utils/auth.js";
import BanPhoneModel from "../models/ban-phone.js";

const registerUser = async (req, res) => {
  const validationResult = checkRegister(req.body ?? {});
  if (validationResult !== true) {
    return res.status(422).json(validationResult);
  }
  const { username, name, email, password, phone } = req.body;

  // بعد از هر پاسخ حتماً return می‌کنیم تا اجرای تابع ادامه پیدا نکند
  const isUserBan = await BanPhoneModel.findOne({ phone });
  if (isUserBan) {
    return res.status(403).json({
      message: "این شماره مسدود شده است",
    });
  }

  const isUserExists = await UserModel.findOne({
    $or: [{ username }, { email }],
  });
  if (isUserExists) {
    return res.status(409).json({
      message: "نام کاربری یا ایمیل از قبل وجود دارد",
    });
  }

  const countOfUser = await UserModel.countDocuments();
  const hashedPass = await hashPassword(password);
  const user = await UserModel.create({
    username,
    name,
    email,
    password: hashedPass,
    phone,
    role: countOfUser > 0 ? "USER" : "ADMIN",
  });
  const userObject = user.toObject();
  Reflect.deleteProperty(userObject, "password");
  const token = generateToken({ id: user._id });
  return res.status(201).json({ user: userObject, token });
};

const loginUser = async (req, res) => {
  const { identifier, password, isRememberMe } = req.body ?? {};

  // بررسی نوع، جلوی NoSQL Injection را هم می‌گیرد (مثلاً identifier = { "$ne": null })
  if (
    typeof identifier !== "string" ||
    typeof password !== "string" ||
    !identifier ||
    !password
  ) {
    return res.status(422).json({
      message: "ایمیل/نام کاربری و رمز عبور الزامی است",
    });
  }

  const user = await UserModel.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  });

  if (!user) {
    return res.status(401).json({
      message: "کاربری با این مشخصات یافت نشد",
    });
  }

  const validPassword = await verifyPassword(password, user.password);

  if (!validPassword) {
    return res.status(401).json({
      message: "رمز عبور وارد شده نادرست است",
    });
  }

  const isUserBan = await BanPhoneModel.exists({ phone: user.phone });
  if (isUserBan) {
    return res.status(403).json({
      message: "حساب کاربری شما مسدود شده است",
    });
  }

  const token = generateToken({
    id: user._id,
    isRememberMe: isRememberMe === true,
  });

  return res.status(200).json({
    message: "ورود با موفقیت بود",
    token,
  });
};

export { registerUser, loginUser };
