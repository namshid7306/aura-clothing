import express from "express";
import {
  loginUser,
  signupUser,
  verifyOtp,
  forgotPasswordOtp,
  resetPasswordWithOtp,
  verifyResetOtp,
} from "../controllers/userAuthController.js";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { changePassword } from "../controllers/userAuthController.js";
import { googleLogin } from "../controllers/userAuthController.js";

const router = express.Router();

router.post("/signup", signupUser);
router.post("/verify-otp", verifyOtp);
router.post("/login", loginUser);
router.post("/forgot-password-otp", forgotPasswordOtp);
router.post("/reset-password-otp", resetPasswordWithOtp);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/google-login", googleLogin);


/* ================= GET USER PROFILE ================= */
router.get("/profile", authMiddleware(["user"]), async (req, res) => {
  try {
    // ADDED "addresses" to the select list
    const user = await User.findById(req.user.id).select(
      "name email phone addresses createdAt profilePic"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to load profile" });
  }
});

/* ================= UPDATE USER PROFILE & ADDRESSES ================= */
router.put("/profile", authMiddleware(["user"]), async (req, res) => {
  try {
    const { name, phone, addresses, profilePic } = req.body;

    const updateFields = {};

    if (name) updateFields.name = name;
    if (phone) updateFields.phone = phone;
    if (addresses) updateFields.addresses = addresses;

    
    if (profilePic !== undefined) {
      updateFields.profilePic = profilePic;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true, runValidators: true }
    ).select("name email phone addresses profilePic createdAt");

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ success: false, message: "Failed to update profile" });
  }
});

//change password
router.put("/change-password", authMiddleware(["user"]), changePassword);


export default router;
