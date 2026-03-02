import Category from "../models/category.js";
import Product from "../models/product.js";

/* ================= GET ALL CATEGORIES ================= */
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });

    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const productCount = await Product.countDocuments({
          category: cat.name,
          isDeleted: false,
        });

        return {
          ...cat._doc,
          productCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      categories: categoriesWithCount,
    });
  } catch (error) {
    console.error("getAllCategories error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


/* ================= ADD CATEGORY ================= */
export const addCategory = async (req, res) => {
  try {
    const { name } = req.body;

    const exists = await Category.findOne({ name: name.toLowerCase() });
    if (exists) {
      return res.status(400).json({ success: false, message: "Category exists" });
    }

    const category = await Category.create({ name });

    res.status(201).json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ================= UPDATE STATUS ================= */
export const toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    category.status = category.status === "active" ? "disabled" : "active";
    await category.save();

    res.status(200).json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ================= DELETE CATEGORY ================= */
export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};
