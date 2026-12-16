import Validator from "fastest-validator";
const v = new Validator();

// همه‌ی فیلدها اختیاری هستند.
// $$strict باعث می‌شود فیلدهای اضافه مثل role رد شوند (کاربر نباید نقش خودش را تغییر دهد)
const schema = {
  name: { type: "string", min: 3, max: 255, optional: true },
  username: { type: "string", min: 3, max: 100, optional: true },
  email: { type: "email", max: 100, optional: true },
  password: { type: "string", min: 8, max: 24, optional: true },
  phone: { type: "string", max: 11, optional: true },
  $$strict: true,
};

const checkUpdateUser = v.compile(schema);
export default checkUpdateUser;
