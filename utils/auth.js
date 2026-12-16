  import { hash, compare } from "bcrypt";
  import jwt from "jsonwebtoken";
  const hashPassword = async (pass) => {
    const passHash = await hash(pass, 12);
    return passHash;
  };
  const generateToken = ({ id, isRememberMe }) => {
    return jwt.sign({ id }, process.env.JST_SECRET, {
      expiresIn: isRememberMe ? "7d" : "1h",
    });
  };
  const verifyPassword = async (pass, hashedPass) => {
    const isValid = await compare(pass, hashedPass);
    return isValid;
  };
  const verifyToken = async (token) => {
    try {
      const isValid = jwt?.verify(token, process.env.JST_SECRET);
      return isValid;
    } catch (err) {
      return false;
    }
  };
  export { hashPassword, generateToken, verifyPassword, verifyToken };
