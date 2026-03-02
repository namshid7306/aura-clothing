import express from "express";
import {
  createCoupon,
  getCoupons,
  deleteCoupon,
  applyCoupon,
} from "../controllers/couponController.js";

const router = express.Router();

/* ADMIN */
router.post("/create", createCoupon);
router.get("/", getCoupons);
router.delete("/:id", deleteCoupon);

/* USER */
router.post("/apply", applyCoupon);

export default router;
