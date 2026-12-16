import Validator from "fastest-validator";

const v = new Validator();

const schema = {
  title: { type: "string", min: 3, max: 255 },
  time: { type: "string", min: 1, max: 100 },
  // در form-data مقدار به صورت رشته می‌آید؛ convert آن را به عدد ۰ یا ۱ تبدیل می‌کند
  free: { type: "number", integer: true, min: 0, max: 1, convert: true },
  $$strict: true,
};

const checkSession = v.compile(schema);

export default checkSession;
