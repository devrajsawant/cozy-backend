import express from "express";
import { getAllUsers, getUserById, updateUserStatus} from "./admin.controller.js";
import authenticate from "../auth/auth.middleware.js";
import authorize from "../auth/authorization.middleware.js";

const router = express.Router();

router.get(
  "/users",
  authenticate,
  authorize("admin", "superadmin"),
  getAllUsers
);

router.get(
  "/users/:id",
  authenticate,
  authorize("admin", "superadmin"),
  getUserById
);

router.patch(
  "/users/:id/status",
  authenticate,
  authorize("admin", "superadmin"),
  updateUserStatus
);

export default router;