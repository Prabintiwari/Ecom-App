import { Request, Response, NextFunction } from "express";
import { addToCartSchema, updateCartSchema } from "../utils/zod";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middleware/auth";

const addToCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const validatedData = addToCartSchema.parse(req.body);

    const product = await prisma.product.findUnique({
      where: { id: validatedData.product_id },
      select: {
        id: true,
        title: true,
        price: true,
        discount: true,
        stock: true,
        thumbnail: true,
        isActive: true,
      },
    });

    if (!product) {
      return next({
        status: 404,
        success: false,
        message: "Product not found",
      });
    }

    if (!product.isActive) {
      return next({
        status: 400,
        success: false,
        message: "Product is not available",
      });
    }

    // Check stock availability
    if (product.stock < validatedData.count) {
      return next({
        status: 400,
        success: false,
        message: `Only ${product.stock} items available in stock`,
      });
    }

    // Check if item already in cart
    const existingCartItem = await prisma.cart.findUnique({
      where: {
        user_id_product_id: {
          user_id: userId,
          product_id: validatedData.product_id,
        },
      },
    });

    let cartItem;

    if (existingCartItem) {
      // Update existing cart item
      const newCount = existingCartItem.count + validatedData.count;

      if (product.stock < newCount) {
        return next({
          status: 400,
          success: false,
          message: `Cannot add more. Only ${product.stock} items available`,
        });
      }

      cartItem = await prisma.cart.update({
        where: { id: existingCartItem.id },
        data: { count: newCount },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
              price: true,
              discount: true,
              thumbnail: true,
              stock: true,
            },
          },
        },
      });
    } else {
      // Create new cart item
      cartItem = await prisma.cart.create({
        data: {
          user_id: userId,
          product_id: validatedData.product_id,
          count: validatedData.count,
          image: product.thumbnail,
        },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
              price: true,
              discount: true,
              thumbnail: true,
              stock: true,
            },
          },
        },
      });
    }

    return next({
      status: 200,
      success: true,
      message: "Product added to cart",
      data: { cartItem },
    });
  } catch (error) {
    console.error("Error adding to cart:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const getMyCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      next({ status: 404, success: false, message: "User Not found!" });
    }

    const cartItems = await prisma.cart.findMany({
      where: { user_id: userId },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            discount: true,
            thumbnail: true,
            stock: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const subtotal = cartItems.reduce((sum, item) => {
      const price = item.product.price;
      const discount = item.product.discount || 0;
      const discountedPrice = price - (price * discount) / 100;
      return sum + discountedPrice * item.count;
    }, 0);

    const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);

    next({
      status: 200,
      success: true,
      data: {
        items: cartItems,
        summary: {
          totalItems,
          subtotal: Math.round(subtotal * 100) / 100,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const updateCartItem = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { cartId } = req.params;

    if (!userId) {
      next({ status: 404, success: false, message: "User Not found!" });
    }

    // Validate request
    const validatedData = updateCartSchema.parse(req.body);

    const cartItem = await prisma.cart.findFirst({
      where: {
        id: cartId,
        user_id: userId,
      },
      include: {
        product: true,
      },
    });

    if (!cartItem) {
      return next({
        status: 404,
        success: false,
        message: "Cart item not found",
      });
    }

    // Check stock availability
    if (cartItem.product.stock < validatedData.count) {
      next({
        status: 400,
        success: false,
        message: `Only ${cartItem.product.stock} items available`,
      });
    }

    // Update cart item
    const updatedCart = await prisma.cart.update({
      where: { id: cartId },
      data: { count: validatedData.count },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            discount: true,
            thumbnail: true,
            stock: true,
          },
        },
      },
    });
    next({
      status: 200,
      success: true,
      message: "Cart updated successfully",
      data: { updatedCart },
    });
  } catch (error) {
    console.error("Error updating cart:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Remove from Cart
const removeFromCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { cartId } = req.params;

    if (!userId) {
      return next({ status: 401, success: false, message: "User Not found!" });
    }

    // Check if cart item exists and belongs to user
    const cartItem = await prisma.cart.findFirst({
      where: {
        id: cartId,
        user_id: userId,
      },
    });

    if (!cartItem) {
      return next({
        status: 404,
        success: false,
        message: "Cart item not found",
      });
    }

    // Delete cart item
    await prisma.cart.delete({
      where: { id: cartId },
    });
    next({ status: 200, success: true, message: "Item removed from cart" });
  } catch (error) {
    console.error("Error removing from cart:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Clear Cart
const clearCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 401, success: false, message: "User Not found!" });
    }

    // Delete all cart items for user
    await prisma.cart.deleteMany({
      where: { user_id: userId },
    });
    next({ status: 200, success: true, message: "Cart cleared successfully" });
  } catch (error) {
    console.error("Error clearing cart:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};
export { addToCart, getMyCart, updateCartItem, removeFromCart, clearCart };
