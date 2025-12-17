import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import {} from "../types/global";
import { UserRole } from "../types/user.types";
import prisma from "../utils/prisma";

interface User {
  id: string;
  email: string;
  role: string;
}
interface JwtPayload {
  id: string;
  email: string;
  role: string;
  user: string;
}
interface AuthRequest extends Request {
  id?: string;
  role?: string;
}

const JWT_SECRET = process.env.JWT_SECRET;

const generateToken = (user: User): string => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }

  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    next({ status: 401, success: false, message: "Access token required" });
    return;
  }
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return next({
        status: 403,
        success: false,
        message: "Invalid or expired token",
      });
    }
    const payload = decoded as JwtPayload;
    req.id = payload.id;
    req.role = payload.role;
    next();
  });
};

const AdminOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.role) {
      next({ status: 400, success: false, message: "Authentication required" });
    }
    if (req.role === UserRole.ADMIN) {
      next();
      return;
    }
    next({
      success: false,
      status: 403,
      message: "You do not have permission to perform this action",
    });
    return;
  } catch (error) {
    console.log(error);
    next({ success: false, status: 500, message: "Internal server error!" });
  }
};
const staffOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.role) {
      next({ status: 400, success: false, message: "Authentication required" });
    }
    if (req.role === UserRole.VENDOR || req.role === UserRole.ADMIN) {
      next();
      return;
    }
    next({
      success: false,
      status: 403,
      message: "You do not have permission to perform this action",
    });
    return;
  } catch (error) {
    console.log(error);
    next({ success: false, status: 500, message: "Internal server error!" });
  }
};

const canReviewProduct = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { productId } = req.params;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    // Check if already reviewed
    const existingReview = await prisma.review.findFirst({
      where: {
        userId,
        productId,
      },
    });

    if (existingReview) {
      return next({
        status: 201,
        success: true,
        message: "Already reviewed!",
        data: { canReview: false, existingReview },
      });
    }

    // Check if purchased and delivered
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId,
          status: "DELIVERED",
        },
      },
    });

    if (!hasPurchased) {
      return next({
        status: 201,
        success: true,
        message: "not purchased!",
        data: { canReview: false },
      });
    }

    return res.status(200).json({
      success: true,
      data: { canReview: true },
    });
  } catch (error) {
    console.error("Error checking review eligibility:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

export {
  generateToken,
  authenticateToken,
  AuthRequest,
  AdminOnly,
  staffOnly,
  canReviewProduct,
};
