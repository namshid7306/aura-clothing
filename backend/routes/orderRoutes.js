import express from "express";
import { cancelOrder } from "../controllers/ordercontroller.js";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  createOrder,
  getUserOrders,
  getOrderById,
  getAllOrders,
} from "../controllers/ordercontroller.js";

const router = express.Router();

router.post("/create", authMiddleware, createOrder);

router.get("/", authMiddleware(["user"]), getUserOrders);
router.get("/:id", authMiddleware(["user"]), getOrderById);
router.put("/cancel/:orderId", authMiddleware(["user"]), cancelOrder);

router.get("/admin/all", authMiddleware(["admin"]), getAllOrders);


export default router;
