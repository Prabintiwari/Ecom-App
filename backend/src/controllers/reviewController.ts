import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth";
import { createReviewSchema, updateReviewSchema } from "../utils/zod";
import prisma from "../utils/prisma";

// Create Review
const createReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const validatedData = createReviewSchema.parse(req.body);

    const product = await prisma.product.findUnique({
      where: { id: validatedData.productId },
    });

    if (!product) {
      return next({
        status: 404,
        success: false,
        message: "Product not found",
      });
    }

    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId: validatedData.productId,
        order: {
          userId: userId,
          status: "DELIVERED",
        },
      },
    });

    if (!hasPurchased) {
      return next({
        status: 403,
        success: false,
        message: "You can only review products you have purchased and received",
      });
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        userId: userId,
        productId: validatedData.productId,
      },
    });

    if (existingReview) {
      return next({
        status: 403,
        success: false,
        message:
          "You have already reviewed this product. You can update your existing review.",
      });
    }

    const review = await prisma.review.create({
      data: {
        userId: userId,
        productId: validatedData.productId,
        rating: validatedData.rating,
        comment: validatedData.comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });
    return next({
      status: 200,
      success: true,
      message: "Review submitted successfully",
      data: { review },
    });
  } catch (error) {
    console.error("Error creating review:", error);
    next({
      status: 500,
      success: false,
      message: "Internal server error!",
    });
  }
};

// Get Product Reviews (Public)
const getProductReviews = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return next({
        status: 404,
        success: false,
        message: "Product not found!",
      });
    }

    const [reviews, totalReviews, averageRatingData, ratingStats] =
      await Promise.all([
        prisma.review.findMany({
          where: { productId },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          skip,
          take: limit,
        }),
        prisma.review.count({
          where: { productId },
        }),
        prisma.review.aggregate({
          where: { productId },
          _avg: { rating: true },
        }),
        prisma.review.groupBy({
          by: ["rating"],
          where: { productId },
          _count: { rating: true },
        }),
      ]);

    const averageRating = averageRatingData._avg.rating || 0;

    const ratingDistribution = {
      5: ratingStats.find((s) => s.rating === 5)?._count.rating || 0,
      4: ratingStats.find((s) => s.rating === 4)?._count.rating || 0,
      3: ratingStats.find((s) => s.rating === 3)?._count.rating || 0,
      2: ratingStats.find((s) => s.rating === 2)?._count.rating || 0,
      1: ratingStats.find((s) => s.rating === 1)?._count.rating || 0,
    };

    next({
      status: 200,
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalReviews / limit),
          totalReviews,
          hasMore: skip + reviews.length < totalReviews,
        },
        stats: {
          averageRating: Math.round(averageRating * 10) / 10,
          totalReviews,
          ratingDistribution,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Get User's Reviews
const getUserReviews = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const reviews = await prisma.review.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnail: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return next({
      status: 200,
      success: true,
      data: { count: reviews.length, reviews },
    });
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Update Review
const updateReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { reviewId } = req.params;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const validatedData = updateReviewSchema.parse(req.body);

    const review = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId: userId,
      },
    });

    if (!review) {
      next({
        status: 404,
        success: false,
        message: "Review not found or you don't have permission to update it",
      });
    }

    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: validatedData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });
    next({
      status: 200,
      success: true,
      message: "Review updated successfully",
      data: { updatedReview },
    });
  } catch (error) {
    console.error("Error updating review:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Delete Review (User can delete their own)
const deleteReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { reviewId } = req.params;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const review = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId: userId,
      },
    });

    if (!review) {
      return next({
        status: 404,
        success: false,
        message: "Review not found or you don't have permission to delete it",
      });
    }

    await prisma.review.delete({
      where: { id: reviewId },
    });
    next({
      status: 200,
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting review:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const adminGetAllReviews = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const rating = req.query.rating
      ? parseInt(req.query.rating as string)
      : undefined;
    const productId = req.query.productId as string;

    const where: any = {};
    if (rating) where.rating = rating;
    if (productId) where.productId = productId;

    const [reviews, totalReviews] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
              thumbnail: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);
    next({
      status: 200,
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalReviews / limit),
          totalReviews,
          hasMore: skip + reviews.length < totalReviews,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching all reviews:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

//  Admin: Delete Any Review
const adminDeleteReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const reviewId = req.params.id;
    const { reason } = req.body;

    // Check if review exists
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        product: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!review) {
      return next({ status: 404, success: false, message: "Review not found" });
    }

    // Delete review
    await prisma.review.delete({
      where: { id: reviewId },
    });

    return next({
      status: 200,
      success: true,
      message: "Review deleted successfully by admin",
      data: {
        deletedReview: {
          id: review.id,
          user: review.user.name,
          product: review.product.title,
          reason: reason || "Not specified",
        },
      },
    });
  } catch (error) {
    console.error("Error deleting review (admin):", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const adminGetReviewStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const [totalReviews, averageRatingData, ratingDistribution] =
      await Promise.all([
        prisma.review.count(),
        prisma.review.aggregate({
          _avg: {
            rating: true,
          },
        }),
        prisma.review.groupBy({
          by: ["rating"],
          _count: {
            rating: true,
          },
        }),
      ]);

    const distribution = {
      5: ratingDistribution.find((r) => r.rating === 5)?._count.rating || 0,
      4: ratingDistribution.find((r) => r.rating === 4)?._count.rating || 0,
      3: ratingDistribution.find((r) => r.rating === 3)?._count.rating || 0,
      2: ratingDistribution.find((r) => r.rating === 2)?._count.rating || 0,
      1: ratingDistribution.find((r) => r.rating === 1)?._count.rating || 0,
    };

    next({
      status: 200,
      success: true,
      data: {
        totalReviews,
        averageRating:
          Math.round((averageRatingData._avg.rating || 0) * 10) / 10,
        ratingDistribution: distribution,
      },
    });
  } catch (error) {
    console.error("Error fetching review stats:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

export {
  createReview,
  getProductReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  adminGetAllReviews,
  adminDeleteReview,
  adminGetReviewStats,
};
