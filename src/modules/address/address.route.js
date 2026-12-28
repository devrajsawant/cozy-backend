
import express from "express";

import authenticate from "../auth/auth.middleware.js";

import {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from "./address.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/", getAddresses);
router.get("/:addressId", getAddressById);
router.post("/", createAddress);
router.patch("/:addressId", updateAddress);
router.patch("/:addressId/default", setDefaultAddress);
router.delete("/:addressId", deleteAddress);

export default router;
