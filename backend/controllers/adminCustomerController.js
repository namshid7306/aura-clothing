import User from "../models/User.js";
import Order from "../models/Order.js";

export const getAllCustomers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    const customers = await Promise.all(
      users.map(async (user) => {
        const orderCount = await Order.countDocuments({
          user: user._id,
        });

        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          isVerified: user.isVerified,
          orders: orderCount,
          createdAt: user.createdAt,
        };
      })
    );

    res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    console.error("Fetch customers error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
