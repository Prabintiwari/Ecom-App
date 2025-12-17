import { Router } from "express";
import {  AdminOnly, authenticateToken, staffOnly } from "../middleware/auth";
import { adminDeleteProduct, adminUpdateProduct, createProduct, deleteProductbyUserId, getAllProducts, getProductsById, updateProductbyUserId } from "../controllers/productController";
import { validate } from "../middleware/validate";
import { productSchema } from "../utils/zod";

const router = Router();

router.post("/createProducts",authenticateToken,staffOnly,validate(productSchema), createProduct)
router.get("/", getAllProducts)
router.get("/:id", getProductsById)
router.put("/vendors/update/:id",authenticateToken,validate(productSchema.partial()), updateProductbyUserId)
router.put("/admin/update/:id",authenticateToken,AdminOnly,validate(productSchema.partial()), adminUpdateProduct)
router.delete("/admin/delete/:id",authenticateToken,AdminOnly, adminDeleteProduct)
router.delete("/vendors/delete/:id",authenticateToken, deleteProductbyUserId)
export default router;
