import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true, // ✅ always store uppercase
      trim: true,
    },

    discount: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      enum: ["percent", "fixed"],
      default: "percent",
    },

    minOrder: {
      type: Number,
      default: 0,
    },

    // ✅ MAX DISCOUNT (important for % coupons)
    maxDiscount: {
      type: Number,
      default: null,
    },

    expiryDate: {
      type: Date,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // ✅ OPTIONAL: usage tracking
    usageCount: {
      type: Number,
      default: 0,
    },

    usageLimit: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Coupon", couponSchema);
