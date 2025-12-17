import { z } from "zod";
import { UserRole } from "../types/user.types";
import { OrderStatus, PaymentMethod } from "@prisma/client";

const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(50, "Password too long"),
  name: z.string().min(2, "Name must be at least 2 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

const updateUserRoleSchema = z.object({
  role: z.enum(UserRole),
});

// Validation schema
const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
  address: z
    .object({
      street: z.string(),
      city: z.string(),
      state: z.string().optional(),
      country: z.string(),
      isDefault: z.boolean().optional(),
    })
    .optional(),
});

const createUserSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
  role: z.enum(UserRole),
  address: z.string().optional(),
});

const productSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters"),
  slug: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("Price must be positive"),
  discount: z
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .default(0),
  quantity: z
    .number()
    .int("Quantity must be an integer")
    .min(0, "Quantity cannot be negative")
    .default(0),
  stock: z
    .number()
    .int("Stock must be an integer")
    .min(0, "Stock cannot be negative")
    .default(0),
  images: z
    .array(z.string().url("Each image must be a valid URL"))
    .min(1, "At least one image is required"),
  thumbnail: z.string().url("Thumbnail must be a valid URL"),
  categoryId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID format"),
  isActive: z.boolean().default(true),
});

const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(100),
  slug: z.string().optional(),
  description: z.string().optional(),
  image: z.string().url("Image must be a valid URL").optional(),
  isActive: z.boolean().default(true),
});

const addToCartSchema = z.object({
  product_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
  count: z.number().int().min(1, "Quantity must be at least 1").default(1),
});

const updateCartSchema = z.object({
  count: z.number().int().min(1, "Quantity must be at least 1"),
});

const createOrderSchema = z.object({
  paymentMethod: z.enum(PaymentMethod),
  shippingInfo: z.object({
    street: z.string().min(1, "Street is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().optional(),
    country: z.string().min(1, "Country is required"),
    phone: z.string().min(10, "Valid phone number required"),
  }),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(OrderStatus),
  trackingNumber: z.string().optional(),
});

const createReviewSchema = z.object({
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  comment: z
    .string()
    .min(5, "Comment must be at least 5 characters")
    .max(500, "Comment must be less than 500 characters")
    .optional(),
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().min(5).max(500).optional(),
});

export {
  registerSchema,
  loginSchema,
  createUserSchema,
  categorySchema,
  productSchema,
  updateUserRoleSchema,
  updateUserSchema,
  addToCartSchema,
  updateCartSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  createReviewSchema,
  updateReviewSchema,
};
