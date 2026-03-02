import Order from "../models/Order.js"; 

export const getSalesReport = async (req, res) => {
  try {
    const { from, to } = req.query;

    let filter = {};

    // 📅 Date filter
    if (from && to) {
      filter.createdAt = {
        $gte: new Date(from),
        $lte: new Date(to),
      };
    }

    const orders = await Order.find(filter);

    // 🔹 Total Revenue
    const totalRevenue = orders.reduce(
      (sum, order) => sum + (order.totalAmount || 0),
      0
    );

    // 🔹 Total Orders
    const totalOrders = orders.length;

    // 🔹 Avg Order Value
    const avgOrderValue =
      totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // 🔹 Daily Sales
    const dailyData = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          total: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    const dailySales = dailyData.map((d) => ({
      date: d._id,
      total: d.total,
      orders: d.orders,
    }));

    res.json({
      totalRevenue,
      totalOrders,
      avgOrderValue,
      dailySales,
    });

  } catch (error) {
    console.error("Sales report error:", error);
    res.status(500).json({ message: "Server error" });
  }
};