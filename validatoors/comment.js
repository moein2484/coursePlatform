import Validator from "fastest-validator";

const v = new Validator();

const schema = {
  body: {
    type: "string",
    min: 1,
    max: 5000,
  },

  score: {
    type: "number",
    integer: true,
    min: 1,
    max: 5,
    optional: true,
  },

//   $$strict: true,
};

const checkCommentData = v.compile(schema);

export default checkCommentData;
