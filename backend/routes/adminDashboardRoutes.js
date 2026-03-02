import express from "express";
import Order from "../models/Order.js";
import Product from "../models/product.js";
import User from "../models/User.js";

const router = express.Router();

/* ================= ADMIN STATS ================= */
router.get("/stats", async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const products = await Product.countDocuments();
    const users = await User.countDocuments();

    // ✅ Correct revenue logic (delivered + paid orders)
    const revenueAgg = await Order.aggregate([
      {
        $match: {
          orderStatus: "delivered",
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]);

    const revenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    res.status(200).json({
      totalOrders,
      revenue,
      products,
      users,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
});

/* ================= RECENT ORDERS ================= */
router.get("/recent-orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("_id totalAmount orderStatus contactInfo createdAt")
      .lean();

    const formattedOrders = orders.map((order) => {
      // ✅ Map DB status → UI status
      let statusLabel = "Pending";

      if (order.orderStatus === "delivered") statusLabel = "Delivered";
      else if (order.orderStatus === "cancelled") statusLabel = "Cancelled";

      return {
        _id: order._id,
        amount: order.totalAmount,
        status: statusLabel,
        customer:
          `${order.contactInfo?.firstName || ""} ${
            order.contactInfo?.lastName || ""
          }`.trim() || "Customer",
      };
    });

    res.status(200).json(formattedOrders);
  } catch (error) {
    console.error("Recent orders error:", error);
    res.status(500).json({ message: "Failed to load recent orders" });
  }
});

export default router;
