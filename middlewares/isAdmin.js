const isAdminMiddleware = (req, res, next) => {
  if (req.user?.role === "ADMIN") {
    return next();
  }
  return res
    .status(403)
    .json({ message: "شما دسترسی به انجام این فرایند را ندارید" });
};
export default isAdminMiddleware;
