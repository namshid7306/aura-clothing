import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    user: String,
    email: String,
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
    productName: String,

    rating: Number,
    message: String,

    status: {
      type: String,
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Feedback", feedbackSchema);