import Cart from "../models/cart.model.js";

/* ================= GET CART ================= */
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate("items.product");

    res.status(200).json({
      success: true,
      cartItems: cart ? cart.items : [],
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ success: false });
  }
};

/* ================= ADD TO CART ================= */
export const addToCart = async (req, res) => {
  try {
    const { productId, size, color, quantity } = req.body;

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = new Cart({
        user: req.user.id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === productId &&
        item.size === size &&
        item.color === color
    );

    if (existingItem) {
      existingItem.quantity += quantity || 1;
    } else {
      cart.items.push({
        product: productId,
        size,
        color,
        quantity: quantity || 1,
      });
    }

    await cart.save();

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ success: false });
  }
};

/* ================= UPDATE CART ITEM ================= */
export const updateCartItem = async (req, res) => {
  try {
    const { productId, size, color, quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ success: false });

    cart.items = cart.items.map((item) =>
      item.product.toString() === productId &&
      item.size === size &&
      item.color === color
        ? { ...item._doc, quantity }
        : item
    );

    await cart.save();
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Update cart error:", error);
    res.status(500).json({ success: false });
  }
};

/* ================= REMOVE CART ITEM ================= */
export const removeCartItem = async (req, res) => {
  try {
    const { productId, size, color } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ success: false });

    cart.items = cart.items.filter(
      (item) =>
        !(
          item.product.toString() === productId &&
          item.size === size &&
          item.color === color
        )
    );

    await cart.save();
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Remove cart error:", error);
    res.status(500).json({ success: false });
  }
};
