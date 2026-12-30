import { Router } from "express";
import {
  adminLogin,
  superAdminLogin,
  customerRegister,
  customerLogin,
  getMe,
  createAdmin,
  refreshTokens
} from "./auth.controller.js";
import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = Router();

router.get("/me", authenticate, getMe);

// customer
router.post("/customer/register", customerRegister);
router.post("/customer/login", customerLogin);
// Admin
router.post("/admin/login", adminLogin);

router.post("/refresh", refreshTokens);

// Super Admin
router.post("/superadmin/login", superAdminLogin);
router.post(
  "/superadmin/admins",
  authenticate,
  authorize("super_admin"),
  createAdmin,
);

export default router;
