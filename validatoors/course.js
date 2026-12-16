import Validator from "fastest-validator";

const validator = new Validator();

const courseSchema = {
  name: {
    type: "string",
    min: 1,
    max: 100,
    empty: false,
  },
  description: {
    type: "string",
    min: 1,
    empty: false,
  },
  cover: {
    type: "string",
    min: 1,
    empty: false,
  },
  support: {
    type: "string",
    min: 1,
    empty: false,
  },
  href: {
    type: "string",
    min: 1,
    empty: false,
  },

  price: {
    type: "number",
    min: 0,
    convert: true,
  },

  status: {
    type: "string",
    min: 1,
    empty: false,
  },

  // درصد تخفیف
  discount: {
    type: "number",
    min: 0,
    max: 100,
    convert: true,
  },

  categoryID: {
    type: "string",
    pattern: /^[0-9a-fA-F]{24}$/,
  },

  creator: {
    type: "string",
    pattern: /^[0-9a-fA-F]{24}$/,
    optional: true,
  },
};

const checkCourseData = validator.compile(courseSchema);

export default checkCourseData;
