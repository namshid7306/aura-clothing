import Product from "../models/product.js";

/* ================= ADD PRODUCT ================= */
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      price,
      quantity,
      status,
      images,
      description,
      sizes,
      color,
    } = req.body;

    // ✅ Required validations
    if (!name || price === undefined || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, price and quantity are required",
      });
    }

    if (!images || images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required",
      });
    }

    if (!sizes || sizes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one size is required",
      });
    }

    if (!color) {
      return res.status(400).json({
        success: false,
        message: "Product color is required",
      });
    }

    // ✅ Backend-controlled stock logic
    const derivedStock =
      Number(quantity) === 0
        ? "out_of_stock"
        : Number(quantity) <= 10
        ? "low_stock"
        : "in_stock";

    const newProduct = new Product({
      name: name.trim(),
      sku: sku?.trim(),
      category: category.toLowerCase(),
      price,
      quantity,
      stock: derivedStock,
      status: status?.toLowerCase() || "active",
      images,
      description: description?.trim(),
      sizes: sizes.map((s) => s.toLowerCase()),
      color: color.toLowerCase().trim(),
      // createdBy: req.admin.id,
    });

    await newProduct.save();

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      product: newProduct,
    });
  } catch (error) {
    console.error("Add product error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

/* ================= FETCH PRODUCTS ================= */
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({
      $or: [{ isDeleted: false }, { isDeleted: { $exists: false } }],
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Fetch products error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/* ================= SOFT DELETE PRODUCT ================= */
export const softDeleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Soft delete error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/* ================= UPDATE PRODUCT ================= */
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      sku,
      category,
      price,
      quantity,
      status,
      description,
      images,
      sizes,
      color,
    } = req.body;

    if (!sizes || sizes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Product must have at least one size",
      });
    }

    if (!color) {
      return res.status(400).json({
        success: false,
        message: "Product color is required",
      });
    }

    const derivedStock =
      Number(quantity) === 0
        ? "out_of_stock"
        : Number(quantity) <= 10
        ? "low_stock"
        : "in_stock";

    const updateData = {
      name: name?.trim(),
      sku: sku?.trim(),
      category: category?.toLowerCase(),
      price,
      quantity,
      stock: derivedStock,
      status: status?.toLowerCase() || "active",
      description: description?.trim(),
      sizes: sizes.map((s) => s.toLowerCase()),
      color: color.toLowerCase().trim(),
    };

    if (images && images.length > 0) {
      updateData.images = images;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Update product error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

/* ================= GET PRODUCT BY CATEGORY ================= */
export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.query;

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Category is required",
      });
    }

    const products = await Product.find({
      category: category.toLowerCase(),
      status: "active",
      isDeleted: false,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("PLP fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/* ================= GET PRODUCT BY ID ================= */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product || product.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
