import { Router } from "express";
import { AdminOnly, authenticateToken } from "../middleware/auth";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from "../controllers/categoryController";
import { validate } from "../middleware/validate";
import { categorySchema } from "../utils/zod";

const router = Router();

router.post(
  "/createCategory",
  authenticateToken,
  AdminOnly,
  validate(categorySchema),
  createCategory
);
router.get("/", authenticateToken, AdminOnly, getAllCategories);
router.get("/:id", authenticateToken, AdminOnly, getCategoryById);
router.put(
  "/update/:id",
  authenticateToken,
  AdminOnly,
  validate(categorySchema),
  updateCategory
);
router.delete("/delete/:id", authenticateToken, AdminOnly, deleteCategory);
export default router;
