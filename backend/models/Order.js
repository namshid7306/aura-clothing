import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        name: String,
        price: Number,
        image: String,
        size: String,
        color: String,
        quantity: Number,
      },
    ],

    contactInfo: {
      email: String,
      firstName: String,
      lastName: String,
      phone: String,
    },

    deliveryAddress: {
      street: String,
      city: String,
      state: String,
      zip: String,
      country: String,
    },

    paymentMethod: String, // razorpay / wallet

    subtotal: Number,
    shipping: Number,

    // ✅ ADD THESE (IMPORTANT)
    discount: {
      type: Number,
      default: 0,
    },

    couponCode: {
      type: String,
      default: null,
    },

    totalAmount: Number,

    paymentStatus: {
      type: String,
      enum: ["paid", "refunded", "pending"],
      default: "paid",
    },

    orderStatus: {
      type: String,
      enum: ["confirmed", "cancelled", "delivered"],
      default: "confirmed",
    },

    cancelledAt: {
      type: Date,
    },

    deliveredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
