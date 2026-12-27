
import express from "express";

import authenticate from "../auth/auth.middleware.js";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from "./wishlist.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/", getWishlist);
router.post("/items", addToWishlist);
router.delete("/items/:itemId", removeFromWishlist);
router.delete("/", clearWishlist);

export default router;
