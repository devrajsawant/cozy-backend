
import express from "express";

import {
  uploadProductImage,
  getProductImages,
  updateProductImage,
  deleteProductImage,
} from "./productImage.controller.js";

import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";
import upload from "../../middleware/upload.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("admin", "superadmin"));

// Upload image
router.post(
  "/:productId/images",
  upload.single("image"),
  uploadProductImage
);

// Get all product images
router.get("/:productId/images", getProductImages);

// Update image details
router.patch(
  "/:productId/images/:imageId",
  updateProductImage
);

// Delete image
router.delete(
  "/:productId/images/:imageId",
  deleteProductImage
);

export default router;
