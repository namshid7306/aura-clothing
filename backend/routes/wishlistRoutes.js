import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import mongoose from "mongoose";

const router = express.Router();

/* ================= TOGGLE WISHLIST ================= */
router.post("/toggle", authMiddleware(["user"]), async (req, res) => {
  const userId = req.user.id;
  const { productId } = req.body;

  try {
    // 🔴 validate productId
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid productId" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔴 ensure wishlist exists
    if (!user.wishlist) {
      user.wishlist = [];
    }

    // 🔥 FIX 1: REMOVE NULL VALUES
    user.wishlist = user.wishlist.filter((id) => id != null);

    // 🔥 FIX 2: SAFE CHECK
    const exists = user.wishlist.some(
      (id) => id && id.toString() === productId
    );

    if (exists) {
      // 🔥 REMOVE
      user.wishlist = user.wishlist.filter(
        (id) => id && id.toString() !== productId
      );

      await user.save();

      return res.json({
        message: "Removed from wishlist",
        wishlist: user.wishlist,
      });
    } else {
      // 🔥 ADD
      user.wishlist.push(productId);

      await user.save();

      return res.json({
        message: "Added to wishlist",
        wishlist: user.wishlist,
      });
    }
  } catch (error) {
    console.error("Wishlist error:", error);

    res.status(500).json({
      message: "Wishlist error",
      error: error.message,
    });
  }
});


/* ================= GET USER WISHLIST ================= */
router.get("/", authMiddleware(["user"]), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("wishlist");

    res.json(user?.wishlist || []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch wishlist" });
  }
});

export default router;
