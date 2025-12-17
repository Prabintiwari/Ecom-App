import { Router } from "express";
import {
  AdminOnly,
  authenticateToken,
  canReviewProduct,
} from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createReviewSchema, updateReviewSchema } from "../utils/zod";
import {
  adminDeleteReview,
  adminGetAllReviews,
  adminGetReviewStats,
  createReview,
  deleteReview,
  getProductReviews,
  getUserReviews,
  updateReview,
} from "../controllers/reviewController";

const router = Router();

router.post(
  "/create-review",
  authenticateToken,
  canReviewProduct,
  validate(createReviewSchema),
  createReview
);
router.get("/get-product-reviews", getProductReviews);
router.get("/get-user-reviews", authenticateToken, getUserReviews);
router.put(
  "/update-review/:reviewId",
  authenticateToken,
  validate(updateReviewSchema),
  updateReview
);
router.delete("/delete-review/:reviewId", authenticateToken, deleteReview);

router.get("/admin", authenticateToken, AdminOnly, adminGetAllReviews);

router.delete(
  "/admin/:reviewId",
  authenticateToken,
  AdminOnly,
  adminDeleteReview
);

router.get(
  "/admin/stats",
  authenticateToken,
  AdminOnly,
  adminGetReviewStats
);

export default router;
