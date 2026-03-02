import express from "express";
import {
  getWallet,
  addMoneyToWallet,
  payWithWallet,
} from "../controllers/walletcontroller.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware(["user"]), getWallet);
router.post("/add", authMiddleware(["user"]), addMoneyToWallet);
router.post("/pay", authMiddleware(["user"]), payWithWallet);

export default router;
