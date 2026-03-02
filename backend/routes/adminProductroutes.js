import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  addProduct,
  getAllProducts,
  softDeleteProduct,
  updateProduct,
} from "../controllers/adminProductcontroller.js";

const router = express.Router();

// ADMIN ONLY
router.post("/add", authMiddleware(["admin"]), addProduct);
router.get("/", authMiddleware(["admin"]), getAllProducts);
router.put("/delete/:id", authMiddleware(["admin"]), softDeleteProduct);
router.put("/update/:id", authMiddleware(["admin"]), updateProduct);

export default router;
