import express from "express";
import { getSearch } from "../controllers/search.js";
const searchRouter = express.Router();
searchRouter.route("/:keyword").get(getSearch);

export default searchRouter;
