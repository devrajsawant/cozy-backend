import { Router } from "express";
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  deleteUserAccount,
} from "./users.controller.js";
import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = Router();

router.get("/me", authenticate, authorize("customer"), getUserProfile);

router.patch("/me", authenticate, authorize("customer"), updateUserProfile);

router.delete("/me", authenticate, deleteUserAccount);

router.patch(
  "/change-password",
  authenticate,
  authorize("customer"),
  changePassword,
);

export default router;
