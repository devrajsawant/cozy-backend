import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "./product.controller.js";
import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = express.Router();

router.post("/", authenticate, authorize("admin", "superadmin"), createProduct);

router.get("/", authenticate, authorize("admin", "superadmin"), getProducts);

router.get(
  "/:id",
  authenticate,
  authorize("admin", "superadmin"),
  getProductById,
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin", "superadmin"),
  updateProduct,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin", "superadmin"),
  deleteProduct,
);
export default router;
