import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const CartContext = createContext();

/* ===== helper to map backend cart to UI cart ===== */
const mapBackendCart = (items = []) =>
  items.map((item) => ({
    id: item.product._id,
    name: item.product.name,
    price: item.product.price,
    image: item.product.images?.[0],
    size: item.size,
    color: item.color,
    quantity: item.quantity,
    inStock: item.product.stock === "in_stock",
    availableSizes: item.product.sizes || [],
  }));

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // ✅ COUPON STATE
  const [coupon, setCoupon] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("userToken");
  const isLoggedIn = Boolean(token);

  /* ================= RESTORE COUPON ================= */
  useEffect(() => {
    const savedCoupon = localStorage.getItem("coupon");

    if (savedCoupon) {
      setCoupon(JSON.parse(savedCoupon));
    }
  }, []);

  /* ================= FETCH CART ================= */
  const fetchCartFromDB = async () => {
    try {
      const res = await fetch("http://localhost:4001/api/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      if (data.success) {
        setCartItems(mapBackendCart(data.cartItems));
      }
    } catch (err) {
      console.error("Fetch cart failed", err);
    }
  };

  /* ================= LOAD CART ================= */
  useEffect(() => {
    if (!isLoggedIn) {
      setCartItems([]);
      setCoupon(null); // ✅ clear coupon on logout
      localStorage.removeItem("coupon");
      return;
    }

    fetchCartFromDB();
  }, [isLoggedIn]);

  /* ================= ADD TO CART ================= */
  const addToCart = async (product, size, color) => {
    if (!isLoggedIn) {
      alert("Please login to add products to cart");
      navigate("/login");
      return;
    }

    try {
      await fetch("http://localhost:4001/api/cart/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product._id,
          size,
          color,
          quantity: 1,
        }),
      });

      await fetchCartFromDB();
    } catch (err) {
      console.error("Add to cart failed", err);
    }
  };

  /* ================= DECREASE ================= */
  const decreaseQuantity = async (id, size, color, quantity) => {
    if (quantity <= 1) {
      return removeFromCart(id, size, color);
    }

    try {
      await fetch("http://localhost:4001/api/cart/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: id,
          size,
          color,
          quantity: quantity - 1,
        }),
      });

      await fetchCartFromDB();
    } catch (err) {
      console.error("Decrease quantity failed", err);
    }
  };

  /* ================= REMOVE ================= */
  const removeFromCart = async (id, size, color) => {
    try {
      await fetch("http://localhost:4001/api/cart/remove", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: id,
          size,
          color,
        }),
      });

      await fetchCartFromDB();
    } catch (err) {
      console.error("Remove cart item failed", err);
    }
  };

  /* ================= UPDATE SIZE ================= */
  const updateSize = async (id, oldSize, newSize, color) => {
    const item = cartItems.find(
      (i) => i.id === id && i.size === oldSize && i.color === color
    );

    if (!item) return;

    try {
      await fetch("http://localhost:4001/api/cart/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: id,
          size: newSize,
          color,
          quantity: item.quantity,
        }),
      });

      await fetchCartFromDB();
    } catch (err) {
      console.error("Update size failed", err);
    }
  };

  /* ================= APPLY COUPON ================= */
  const applyCoupon = async (code, cartTotal) => {
    if (coupon) {
      return { success: false, message: "Coupon already applied" };
    }

    try {
      const res = await fetch("http://localhost:4001/api/coupons/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code, cartTotal }),
      });

      const data = await res.json();

      if (data.success) {
        const newCoupon = {
          code: code.toUpperCase(),
          discount: data.discount,
        };

        setCoupon(newCoupon);

        // ✅ save in localStorage
        localStorage.setItem("coupon", JSON.stringify(newCoupon));

        return { success: true, message: "Coupon applied successfully" };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return { success: false, message: "Error applying coupon" };
    }
  };

  /* ================= REMOVE COUPON ================= */
  const removeCoupon = () => {
    setCoupon(null);
    localStorage.removeItem("coupon");
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decreaseQuantity,
        removeFromCart,
        updateSize,

        // ✅ COUPON
        coupon,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
