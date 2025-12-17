import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth";
import { createOrderSchema, updateOrderStatusSchema } from "../utils/zod";
import prisma from "../utils/prisma";
import { generateOrderNumber } from "../utils/generateOrderNumber";
import { OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import transporter from "../utils/emailServices";
import orderConfirmationEmail from "../templets/orderEmailTemplet/orderConfirmationEmail";
import orderCancelledEmail from "../templets/orderEmailTemplet/orderCancelledEmail ";
import orderProcessingEmail from "../templets/orderEmailTemplet/updateOrderStatus/orderProcessingEmail";
import orderShippedEmail from "../templets/orderEmailTemplet/updateOrderStatus/orderShippedEmail";
import orderDeliveredEmail from "../templets/orderEmailTemplet/updateOrderStatus/orderDeliveredEmail";
import generateTrackingNumber from "../utils/generateTrackingNumber";

// Create Order from Cart
const createOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    // Validate request
    const validatedData = createOrderSchema.parse(req.body);

    // Get user's cart items
    const cartItems = await prisma.cart.findMany({
      where: { user_id: userId },
      include: {
        product: true,
      },
    });

    if (cartItems.length === 0) {
      return next({ status: 400, success: false, message: "Cart is empty!" });
    }

    // Validate stock availability for all items
    for (const item of cartItems) {
      if (item.product.stock < item.count) {
        return next({
          status: 400,
          success: false,
          message: `Insufficient stock for ${item.product.title}. Only ${item.product.stock} available.`,
        });
      }

      if (!item.product.isActive) {
        return next({
          status: 400,
          success: false,
          message: `Product ${item.product.title} is no longer available`,
        });
      }
    }

    // Calculate total
    const total = cartItems.reduce((sum, item) => {
      const price = item.product.price;
      const discount = item.product.discount || 0;
      const discountedPrice = price - (price * discount) / 100;
      return sum + discountedPrice * item.count;
    }, 0);

    // Create order with order items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // 1. Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          trackingNumber:generateTrackingNumber(),
          userId: userId,
          total: Math.round(total * 100) / 100,
          paymentMethod: validatedData.paymentMethod,
          shippingInfo: validatedData.shippingInfo,
          status: OrderStatus.PENDING,
          paymentStatus:
            validatedData.paymentMethod === PaymentMethod.CASH_ON_DELIVERY
              ? PaymentStatus.PENDING
              : PaymentStatus.PENDING,
        },
      });

      // 2. Create order items
      const orderItemsData = cartItems.map((item) => {
        const price = item.product.price;
        const discount = item.product.discount || 0;
        const discountedPrice = price - (price * discount) / 100;

        return {
          orderId: newOrder.id,
          productId: item.product_id,
          quantity: item.count,
          price: Math.round(discountedPrice * 100) / 100,
        };
      });

      await tx.orderItem.createMany({
        data: orderItemsData,
      });

      // 3. Update product stock
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.product_id },
          data: {
            stock: {
              decrement: item.count,
            },
          },
        });
      }

      // 4. Clear user's cart
      await tx.cart.deleteMany({
        where: { user_id: userId },
      });

      // 5. Fetch complete order with items
      const completeOrder = await tx.order.findUnique({
        where: { id: newOrder.id },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                  images: true,
                },
              },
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

      return completeOrder;
    });
    next({
      status: 200,
      success: true,
      message: "Order placed successfully",
      data: { order },
    });
    if (order) {
      await transporter.sendMail({
        from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
        to: order.user.email,
        subject: `Order Confirmation - ${order.orderNumber}`,
        html: orderConfirmationEmail(order.user.name, order),
      });
    }
  } catch (error) {
    console.error("Error creating order:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Get User's Orders
const getMyOrders = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [orders, totalOrders] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        include: {
          items: {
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
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.order.count({
        where: { userId },
      }),
    ]);

    return next({
      status: 200,
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalOrders / limit),
          totalOrders,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return next({
      status: 500,
      success: false,
      message: "Internal server error!",
    });
  }
};

// Get Single Order
const getOrderById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { orderId } = req.params;

    if (!userId) {
      next({ status: 404, success: false, message: "User Not found!" });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: userId,
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                slug: true,
                thumbnail: true,
                price: true,
                discount: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!order) {
      next({ status: 404, success: false, message: "Order not found" });
    }
    next({ status: 200, success: true, data: { order } });
  } catch (error) {
    console.error("Error fetching order:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Cancel Order (User)
const cancelOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { orderId } = req.params;

    if (!userId) {
      next({ status: 404, success: false, message: "User Not found!" });
    }

    // Get order with items
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: userId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return next({ status: 404, success: false, message: "Order not found" });
    }

    // Can only cancel pending or processing orders
    if (
      order.status !== OrderStatus.PENDING &&
      order.status !== OrderStatus.PROCESSING
    ) {
      return next({
        status: 400,
        success: false,
        message: `Cannot cancel order with status: ${order.status}`,
      });
    }

    // Update order and restore stock in transaction
    await prisma.$transaction(async (tx) => {
      // 1. Update order status
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.CANCELLED,
          paymentStatus: PaymentStatus.FAILED,
        },
      });

      // 2. Restore product stock
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    });
    next({
      status: 200,
      success: true,
      message: "Order cancelled successfully",
    });
    const orderWithUser = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });
    if (orderWithUser) {
      await transporter.sendMail({
        from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
        to: orderWithUser.user.email,
        subject: `Order Cancelled - ${orderWithUser.orderNumber}`,
        html: orderCancelledEmail(
          orderWithUser.user.name,
          orderWithUser.orderNumber,
          orderWithUser.total,
          "user"
        ),
      });
    }
  } catch (error) {
    console.error("Error cancelling order:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Update Order Status (Admin Only)
const updateOrderStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;
    const { orderId } = req.params;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }
    // Get order with items
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return next({ status: 404, success: false, message: "Order not found" });
    }

    const validatedData = updateOrderStatusSchema.parse(req.body);

    let trackingNumber = validatedData.trackingNumber;

    if (validatedData.status === OrderStatus.SHIPPED && !trackingNumber) {
      const existingOrder = await prisma.order.findUnique({
        where: { id: orderId },
        select: { trackingNumber: true },
      });

      if (!existingOrder?.trackingNumber) {
        trackingNumber = generateTrackingNumber();
      } else {
        trackingNumber = existingOrder.trackingNumber;
      }
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: validatedData.status,
        trackingNumber: trackingNumber,
        paymentStatus:
          validatedData.status === OrderStatus.DELIVERED
            ? PaymentStatus.COMPLETED
            : validatedData.status === OrderStatus.PENDING ||
              validatedData.status === OrderStatus.PROCESSING ||
              validatedData.status === OrderStatus.SHIPPED
            ? PaymentStatus.PENDING
            : validatedData.status === OrderStatus.CANCELLED
            ? PaymentStatus.FAILED
            : undefined,
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
              },
            },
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
      message: "Order status updated successfully",
      data: {
        updatedOrder,
        trackingNumber: trackingNumber,
      },
    });

    const userName = updatedOrder.user.name;
    const userEmail = updatedOrder.user.email;
    const orderNumber = updatedOrder.orderNumber;

    switch (validatedData.status) {
      case OrderStatus.PROCESSING:
        await transporter.sendMail({
          from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
          to: userEmail,
          subject: `Order Processing - ${orderNumber}`,
          html: orderProcessingEmail(userName, orderNumber),
        });
        break;

      case OrderStatus.SHIPPED:
        await transporter.sendMail({
          from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
          to: userEmail,
          subject: `Order Shipped - ${orderNumber}`,
          html: orderShippedEmail(
            userName,
            orderNumber,
            updatedOrder.trackingNumber || undefined
          ),
        });
        break;

      case OrderStatus.DELIVERED:
        await transporter.sendMail({
          from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
          to: userEmail,
          subject: `Order Delivered - ${orderNumber}`,
          html: orderDeliveredEmail(userName, orderNumber, updatedOrder.total),
        });
        break;

      case OrderStatus.CANCELLED:
        await transporter.sendMail({
          from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
          to: userEmail,
          subject: `Order Cancelled - ${orderNumber}`,
          html: orderCancelledEmail(
            userName,
            orderNumber,
            updatedOrder.total,
            "admin"
          ),
        });
        break;
    }
  } catch (error) {
    console.error("Error updating order status:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Get All Orders (Admin Only)
const getAllOrders = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.id;

    if (!userId) {
      return next({ status: 404, success: false, message: "User Not found!" });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status as string;

    const whereClause = status ? { status: status as any } : {};

    const [orders, totalOrders] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  thumbnail: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.order.count({
        where: whereClause,
      }),
    ]);
    next({
      status: 200,
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalOrders / limit),
          totalOrders,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

export {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
};
