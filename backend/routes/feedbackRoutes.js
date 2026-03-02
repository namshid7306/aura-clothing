import express from "express";
import Feedback from "../models/Feedback.js";

const router = express.Router();


// ================= ADMIN - GET ALL FEEDBACKS =================
router.get("/", async (req, res) => {
  try {
    const data = await Feedback.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= GET BY PRODUCT =================
router.get("/product/:productId", async (req, res) => {
  try {
    const data = await Feedback.find({
      productId: req.params.productId,
    }).sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= ADD FEEDBACK =================
router.post("/", async (req, res) => {
  try {
    const feedback = new Feedback(req.body);
    await feedback.save();
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= RESOLVE FEEDBACK =================
router.put("/:id", async (req, res) => {
  try {
    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status: "resolved" },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


export default router;