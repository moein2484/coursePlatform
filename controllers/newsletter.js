import NewsLetterModel from "../models/newsletter.js";

const getAllNewsLetters = async (req, res) => {
  const NewsLetters = await NewsLetterModel?.find();
  res.status(200).json({ NewsLetters });
};
const createNewsLetters = async (req, res) => {
  const { email } = req?.body;
  const NewsEmail = await NewsLetterModel?.create({ email });
  res.status(200).json({ NewsEmail });
};
export { getAllNewsLetters ,createNewsLetters };
