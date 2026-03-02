import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    sku: {
      type: String,
      unique: true,
    },

    category: {
  type: String,
  required: true,
  lowercase: true,
  trim: true,
},


    price: { type: Number, required: true },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

   stock: {
  type: String,
  enum: ["in_stock", "out_of_stock", "low_stock"],
  default: "in_stock",
}
,

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    images: {
      type: [String],
      required: true,
      validate: [(val) => val.length <= 4, "Maximum 4 images allowed"],
    },

    sizes: {
      type: [String],
      enum: ["xs", "s", "m", "l", "xl", "xxl"],
      default: [],
    },

 color: {
  type: String,
  required: true,
  lowercase: true,
}
,

    description: {
      type: String,
      default: "",
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    createdBy: { type: String },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });

const Product = mongoose.model("Product", productSchema);
export default Product;
