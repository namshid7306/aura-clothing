import Coupon from "../models/Coupon.js";

// ================= CREATE COUPON ================= 
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discount,
      type,
      minOrder,
      expiryDate,
      maxDiscount,
      usageLimit,
    } = req.body;

    if (!code || !discount) {
      return res.json({
        success: false,
        message: "Code and discount are required",
      });
    }

    const formattedCode = code.toUpperCase().trim();

    // check existing
    const existing = await Coupon.findOne({ code: formattedCode });

    if (existing) {
      return res.json({
        success: false,
        message: "Coupon already exists",
      });
    }

    const coupon = new Coupon({
      code: formattedCode,
      discount,
      type,
      minOrder,
      expiryDate,
      maxDiscount,
      usageLimit,
    });

    await coupon.save();

    res.json({
      success: true,
      message: "Coupon created",
      coupon,
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= GET ALL COUPONS ================= */
export const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      coupons,
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= DELETE COUPON ================= */
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    await Coupon.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Coupon deleted",
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= APPLY COUPON ================= */
export const applyCoupon = async (req, res) => {
  try {
    let { code, cartTotal } = req.body;

    if (!code || !cartTotal) {
      return res.json({
        success: false,
        message: "Coupon code and cart total required",
      });
    }

    code = code.toUpperCase().trim();

    const coupon = await Coupon.findOne({ code });

    if (!coupon) {
      return res.json({
        success: false,
        message: "Invalid coupon code",
      });
    }

    if (!coupon.isActive) {
      return res.json({
        success: false,
        message: "Coupon is disabled",
      });
    }

    // expiry check
    if (coupon.expiryDate && new Date() > coupon.expiryDate) {
      return res.json({
        success: false,
        message: "Coupon expired",
      });
    }

    // min order check
    if (cartTotal < coupon.minOrder) {
      return res.json({
        success: false,
        message: `Minimum order ₹${coupon.minOrder} required`,
      });
    }

    // usage limit check
    if (
      coupon.usageLimit !== null &&
      coupon.usageCount >= coupon.usageLimit
    ) {
      return res.json({
        success: false,
        message: "Coupon usage limit reached",
      });
    }

    /* ===== CALCULATE DISCOUNT ===== */
    let discount = 0;

    if (coupon.type === "percent") {
      discount = (cartTotal * coupon.discount) / 100;

      // apply max discount cap
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discount;
    }

    // safety check
    if (discount > cartTotal) {
      discount = cartTotal;
    }

    res.json({
      success: true,
      message: "Coupon applied",
      discount,
      code: coupon.code,
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};
