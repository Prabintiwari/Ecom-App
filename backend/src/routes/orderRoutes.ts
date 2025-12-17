import { Router } from "express";
import { AdminOnly, authenticateToken } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createOrderSchema, updateOrderStatusSchema } from "../utils/zod";
import { cancelOrder, createOrder, getAllOrders, getMyOrders, getOrderById, updateOrderStatus } from "../controllers/orderController";

const router = Router();
router.post("/create-order",authenticateToken,validate(createOrderSchema),createOrder)
router.get("/get-my-orders",authenticateToken,getMyOrders)
router.get("/:id",authenticateToken,getOrderById)
router.put("/cancel/:orderId",authenticateToken,cancelOrder)
router.put("/update/:orderId",authenticateToken,AdminOnly, validate(updateOrderStatusSchema),updateOrderStatus)
router.get("/",authenticateToken,AdminOnly,getAllOrders)

export default router