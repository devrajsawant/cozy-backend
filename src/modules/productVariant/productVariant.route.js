
import express from "express";

import {
  createVariant,
  getAllVariants,
  getVariantById,
  updateVariant,
} from "./productVariant.controller.js";

import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("admin", "superadmin"));

router.post("/:productId/variants", createVariant);

router.get("/:productId/variants", getAllVariants);

router.get("/:productId/variants/:variantId", getVariantById);

router.patch("/:productId/variants/:variantId", updateVariant);

export default router;
