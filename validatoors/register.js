import Validator from "fastest-validator";
const v = new Validator();
const schema = {
  name: { type: "string", min: 3, max: 255 },
  username: { type: "string", min: 3, max: 100 },
  email: { type: "email", min: 10, max: 100 },
  password: { type: "string", min: 8, max: 24 },
  phone: { type: "string", max: 11 },
  confirmPassword: { type: "equal", field: "password" },
  $$strict: true,
};

const checkRegister = v.compile(schema);
export default checkRegister;
