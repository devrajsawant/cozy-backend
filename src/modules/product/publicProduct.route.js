
import express from "express";
import { getAllPublicProducts } from "./publicProduct.controller.js";

const router = express.Router();

router.get("/", getAllPublicProducts);

export default router;
