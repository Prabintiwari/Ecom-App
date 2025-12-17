import { Request, Response, NextFunction } from "express";
import { productSchema } from "../utils/zod";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middleware/auth";
import { generateSlug, generateUniqueSlug } from "../utils/generateSlug";

const createProduct = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = productSchema.parse(req.body);
    const baseSlug = validatedData.slug || generateSlug(validatedData.title);
    const userId = req.id;

    if (!userId) {
      return next({
        status: 401,
        success: false,
        message: "Unauthorized - User not authenticated",
      });
    }
    const uniqueSlug = await generateUniqueSlug(baseSlug);

    const categoryExists = await prisma.category.findUnique({
      where: { id: validatedData.categoryId },
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }
    if (!categoryExists?.isActive) {
      return res.status(404).json({
        success: false,
        message: "Category not active yet!",
      });
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        ...validatedData,
        slug: uniqueSlug,
        createdBy: userId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    next({
      status: 200,
      success: true,
      message: "Product created successfully",
      data: { product },
    });
  } catch (error) {
    next({ status: 500, success: false, message: "Internal server error" });
  }
};

const getAllProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    next({ status: 200, success: true, data: { products } });
  } catch (error) {
    console.log(error);
    next({ status: 500, success: false, message: "Internal server errror!" });
  }
};

const getProductsById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const productId = req.params.id;

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!product) {
      next({ status: 404, success: false, message: "Product not found" });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.log(error);
    next({ status: 500, success: false, message: "Internal server errror!" });
  }
};
//update product (user who add the product)
const updateProductbyUserId = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const productId = req.params.id;
    const userId = req.id;
    const validatedData = productSchema.partial().parse(req.body);

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return next({
        status: 404,
        success: false,
        message: "Product not found",
      });
    }

    // Check if user is the creator
    if (existingProduct.createdBy !== userId) {
      return next({
        status: 403,
        success: false,
        message: "You don't have permission to update this product",
      });
    }

    // Generate slug
    let uniqueSlug;
    if (!validatedData.slug && !validatedData.title) {
      uniqueSlug = existingProduct.slug;
    } else {
      const baseSlug =
        validatedData.slug ||
        generateSlug(validatedData.title || existingProduct.title);
      uniqueSlug = await generateUniqueSlug(baseSlug);
    }

    // Validate category only if categoryId is provided
    if (validatedData.categoryId) {
      const categoryExists = await prisma.category.findUnique({
        where: { id: validatedData.categoryId },
      });

      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      if (!categoryExists.isActive) {
        return res.status(400).json({
          success: false,
          message: "Category is not active",
        });
      }
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: { ...validatedData, slug: uniqueSlug },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
    next({
      status: 200,
      success: true,
      message: "Product updated successfully",
      data: { product },
    });
  } catch (error) {
    console.error("Update product error:", error);
    next({
      status: 500,
      success: false,
      message: "Internal server error",
    });
  }
};

// Update Product (admin only)
const adminUpdateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const productId = req.params.id;
    const validatedData = productSchema.partial().parse(req.body);

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return next({
        status: 404,
        success: false,
        message: "Product not found",
      });
    }

    // Generate slug
    let uniqueSlug;
    if (!validatedData.slug && !validatedData.title) {
      uniqueSlug = existingProduct.slug;
    } else {
      const baseSlug =
        validatedData.slug ||
        generateSlug(validatedData.title || existingProduct.title);
      uniqueSlug = await generateUniqueSlug(baseSlug);
    }

    if (validatedData.categoryId) {
      const categoryExists = await prisma.category.findUnique({
        where: { id: validatedData.categoryId },
      });

      if (!categoryExists) {
        return next({
          status: 404,
          success: false,
          message: "Category not found",
        });
      }

      if (!categoryExists.isActive) {
        return next({
          status: 400,
          success: false,
          message: "Category is not active",
        });
      }
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: { ...validatedData, slug: uniqueSlug },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
    return next({
      status: 400,
      success: true,
      message: "Product updated successfully",
      data: { product },
    });
  } catch (error) {
    console.error("Update product error:", error);
    next({
      status: 500,
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete Product(admin only)
const adminDeleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const productId = req.params.id;
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return next({
        status: 404,
        success: false,
        message: "Product not found",
      });
    }
    const ordersWithProduct = await prisma.orderItem.findFirst({
      where: { productId: productId },
    });

    if (ordersWithProduct) {
      await prisma.product.update({
        where: { id: productId },
        data: {
          isActive: false,
        },
      });

      return next({
        status: 200,
        success: true,
        message: "Product deactivated successfully (product has order history)",
      });
    } else {
      await prisma.product.delete({
        where: { id: productId },
      });
      next({
        status: 200,
        success: true,
        message: "Product deleted successfully",
      });
    }
  } catch (error) {
    console.error("Delete product error:", error);
    next({
      status: 500,
      success: false,
      message: "Internal server error!",
    });
  }
};

// delete product (user who add the product)
const deleteProductbyUserId = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const productId = req.params.id;
    const userId = req.id;
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return next({
        status: 404,
        success: false,
        message: "Product not found",
      });
    }
    if (existingProduct.createdBy !== userId) {
      return next({
        status: 403,
        success: false,
        message: "You don't have permission to delete this product",
      });
    }
    const ordersWithProduct = await prisma.orderItem.findFirst({
      where: { productId: productId },
    });

    if (ordersWithProduct) {
      await prisma.product.update({
        where: { id: productId },
        data: {
          isActive: false,
        },
      });

      next({
        status: 200,
        success: true,
        message: "Product deactivated successfully (product has order history)",
      });
    } else {
      await prisma.product.delete({
        where: { id: productId },
      });
      next({
        status: 200,
        success: true,
        message: "Product deleted successfully",
      });
    }
  } catch (error) {
    console.error("Delete product error:", error);
    next({
      status: 500,
      success: false,
      message: "Internal server error!",
    });
  }
};
export {
  createProduct,
  getAllProducts,
  getProductsById,
  updateProductbyUserId,
  adminUpdateProduct,
  adminDeleteProduct,
  deleteProductbyUserId,
};
