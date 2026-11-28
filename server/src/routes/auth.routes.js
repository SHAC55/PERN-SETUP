import { Router } from "express";

import {
  register,
  verifyEmail,
  login,
  refresh,
  logout,
  getMe,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../controllers/auth.controller.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  loginSchema,
  registerSchema,
  verifyEmailSchema,
} from "../validators/auth.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", validate(registerSchema), register);

router.post(
  "/verify-email",
  validate(verifyEmailSchema),
  verifyEmail
);

router.post("/login", validate(loginSchema), login);

router.post("/refresh", refresh);

router.post("/logout", logout);

router.get("/me", authenticate, getMe);

router.post("/forgot-password", forgotPassword);

router.post("/verify-reset-otp", verifyResetOtp);

router.post("/reset-password", resetPassword);

export default router;