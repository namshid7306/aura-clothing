import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getAllCustomers } from "../controllers/adminCustomerController.js";

const router = express.Router();

router.get("/", authMiddleware(["admin"]), getAllCustomers);

export default router;
