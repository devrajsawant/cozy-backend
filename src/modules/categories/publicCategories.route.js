
import express from "express";
import { getPublicCategories } from "./categories.controller.js";

const router = express.Router();

router.get("/", getPublicCategories);

export default router;
