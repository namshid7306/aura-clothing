import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} from "../controllers/cart.controller.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware(["user"]), getCart);
router.post("/add", authMiddleware(["user"]), addToCart);
router.put("/update", authMiddleware(["user"]), updateCartItem);
router.delete("/remove", authMiddleware(["user"]), removeCartItem);

export default router;
