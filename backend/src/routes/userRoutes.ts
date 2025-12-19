import { Router } from "express";
import {
  forgotPassword,
  getMe,
  login,
  register,
  resendOtp,
  resetPassword,
  updateUserDetails,
  updateUserRole,
  verifyOtp,
  verifyRegistration,
  getAllUsers,
  deleteUser,
  logout,
} from "../controllers/auth.controller";
import { validate } from "../middleware/validate";
import {
  loginSchema,
  registerSchema,
  updateUserRoleSchema,
  updateUserSchema,
} from "../utils/zod";
import { AdminOnly, authenticateToken } from "../middleware/auth";

const router = Router();

// Signup
router.post("/register", validate(registerSchema), register);
router.post("/verify-register", verifyRegistration);
router.post("/resend-otp", resendOtp);

// Login
router.post("/login", validate(loginSchema), login);

// reset password
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password", resetPassword);

// Protected routes
router.get("/my-profile", authenticateToken, getMe);
router.get("/", authenticateToken, AdminOnly, getAllUsers);
router.post("/", authenticateToken,validate(updateUserSchema), updateUserDetails);
router.put(
  "/:id/role",
  authenticateToken,
  AdminOnly,
  validate(updateUserRoleSchema),
  updateUserRole
);
router.delete('/:id', authenticateToken, deleteUser);
router.post('/logout', authenticateToken, logout);


export default router;
