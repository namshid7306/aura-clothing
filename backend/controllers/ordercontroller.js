import Order from "../models/Order.js";
import Cart from "../models/cart.model.js";
import Wallet from "../models/Wallet.js";
import Coupon from "../models/Coupon.js";

export const createOrder = async (req, res) => {
  try {
    const {
      contactInfo,
      deliveryAddress,
      paymentMethod,
      subtotal,
      shipping,
      totalAmount,

      // ✅ NEW (coupon)
      couponCode,
      discount,
    } = req.body;

    const userId = req.user.id;

    // 1️⃣ Get cart
    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    /* ================= COUPON VALIDATION ================= */
    let finalDiscount = 0;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode });

      if (!coupon || !coupon.isActive) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive coupon",
        });
      }

      // expiry check
      if (coupon.expiryDate && new Date() > coupon.expiryDate) {
        return res.status(400).json({
          success: false,
          message: "Coupon expired",
        });
      }

      // min order check
      if (subtotal < coupon.minOrder) {
        return res.status(400).json({
          success: false,
          message: `Minimum order ₹${coupon.minOrder} required`,
        });
      }

      // usage limit check
      if (
        coupon.usageLimit !== null &&
        coupon.usageCount >= coupon.usageLimit
      ) {
        return res.status(400).json({
          success: false,
          message: "Coupon usage limit reached",
        });
      }

      // 🔥 calculate discount securely
      if (coupon.type === "percent") {
        finalDiscount = (subtotal * coupon.discount) / 100;

        if (coupon.maxDiscount && finalDiscount > coupon.maxDiscount) {
          finalDiscount = coupon.maxDiscount;
        }
      } else {
        finalDiscount = coupon.discount;
      }

      // prevent over discount
      if (finalDiscount > subtotal) {
        finalDiscount = subtotal;
      }
    }

    /* ================= FINAL TOTAL ================= */
    const finalTotal = subtotal + shipping - finalDiscount;

    // 2️⃣ Wallet payment check
    if (paymentMethod === "wallet") {
      const wallet = await Wallet.findOne({ user: userId });

      if (!wallet || wallet.balance < finalTotal) {
        return res.status(400).json({
          success: false,
          message: "Insufficient wallet balance",
        });
      }

      wallet.balance -= finalTotal;
      wallet.transactions.push({
        type: "debit",
        amount: finalTotal,
        description: "Order payment",
      });

      await wallet.save();
    }

    // 3️⃣ Create order
    const order = new Order({
      user: userId,
      items: cart.items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        price: item.product.price,
        image: item.product.images?.[0],
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      })),
      contactInfo,
      deliveryAddress,
      paymentMethod,
      subtotal,
      shipping,

      // ✅ SAVE COUPON DATA
      discount: finalDiscount,
      couponCode: couponCode || null,

      totalAmount: finalTotal,
    });

    await order.save();

    /* ================= UPDATE COUPON USAGE ================= */
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode });

      if (coupon) {
        coupon.usageCount += 1;
        await coupon.save();
      }
    }

    // 4️⃣ Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      orderId: order._id,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ success: false });
  }
};

// ✅ GET ALL ORDERS (for Orders page)
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Fetch orders error:", error);
    res.status(500).json({ success: false });
  }
};

// ✅ GET SINGLE ORDER (for OrderDetails page)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Fetch order error:", error);
    res.status(500).json({ success: false });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    const order = await Order.findOne({ _id: orderId, user: userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.orderStatus !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Order cannot be cancelled",
      });
    }

    order.orderStatus = "cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
};
