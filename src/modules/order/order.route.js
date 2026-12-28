
import { Router } from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  buyNow,
  cancelOrder 
} from "./order.controller.js";

import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = Router();

router.use(authenticate, authorize("customer"));

router.post("/checkout", createOrder);

router.get("/", getOrders);

router.get("/:orderId", getOrderById);

router.post("/buynow", buyNow);

router.patch("/:orderId/cancel", cancelOrder);
export default router;
