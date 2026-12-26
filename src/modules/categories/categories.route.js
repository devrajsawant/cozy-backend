import express from "express";
import { createCategory, getCategories, updateCategory, getCategoryById } from "./categories.controller.js";
import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("admin", "superadmin"),
  createCategory
);

router.get(
  "/",
  authenticate,
  authorize("admin", "superadmin"),
  getCategories
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin", "superadmin"),
  updateCategory
);

router.get(
  "/:id",
  authenticate,
  authorize("admin", "superadmin"),
  getCategoryById
);

export default router;