
import { Router } from "express";

import { getAllOrders,getAdminOrderById } from "./order.controller.js";

import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/", getAllOrders);
router.get("/:orderId", getAdminOrderById);

export default router;
