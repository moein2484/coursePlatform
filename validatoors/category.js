import Validator from "fastest-validator";
const v = new Validator();
const schema = {
  title: { type: "string", min: 3, max: 255 },
  href: { type: "string", min: 3, max: 255 },
  $$strict: true,
};

// برای ویرایش، هر دو فیلد اختیاری هستند ولی حداقل یکی باید ارسال شود
const updateSchema = {
  title: { type: "string", min: 3, max: 255, optional: true },
  href: { type: "string", min: 3, max: 255, optional: true },
  $$strict: true,
};

const checkCategory = v.compile(schema);
const checkCategoryUpdate = v.compile(updateSchema);
export { checkCategoryUpdate };
export default checkCategory;
