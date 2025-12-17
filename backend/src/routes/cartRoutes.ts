import { Router } from "express";
import { addToCart, clearCart, getMyCart, removeFromCart, updateCartItem } from "../controllers/cartController";
import { authenticateToken } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { addToCartSchema, updateCartSchema } from "../utils/zod";

const router = Router();

router.post("/addtocart", authenticateToken,validate(addToCartSchema), addToCart);
router.get("/get-my-cart", authenticateToken, getMyCart);
router.put("/update-cart-items/:cartId", authenticateToken,validate(updateCartSchema), updateCartItem);
router.delete("/remove-products/:cartId", authenticateToken, removeFromCart);
router.delete("/clear-cart", authenticateToken, clearCart);

export default router;
