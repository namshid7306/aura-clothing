import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getAllCategories,
  addCategory,
  toggleCategoryStatus,
  deleteCategory,
} from "../controllers/adminCategoryController.js";

const router = express.Router();

router.get("/", authMiddleware(["admin"]), getAllCategories);
router.post("/add", authMiddleware(["admin"]), addCategory);
router.put("/toggle/:id", authMiddleware(["admin"]), toggleCategoryStatus);
router.delete("/:id", authMiddleware(["admin"]), deleteCategory);

export default router;
