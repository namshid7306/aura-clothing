import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const API = import.meta.env.VITE_API_URL;

  /* ================= GET TOKEN ================= */
  const getToken = () => localStorage.getItem("userToken");

  /* ================= FETCH ================= */
  const fetchWishlist = async () => {
    try {
      const token = getToken();

      if (!token) {
        setWishlistItems([]);
        return;
      }

      const res = await axios.get(`${API}/api/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setWishlistItems(res.data);
    } catch (err) {
      console.error("Fetch wishlist error:", err);
    }
  };

  /* ================= LOAD ================= */
  useEffect(() => {
    fetchWishlist();
  }, []);

  /* ================= TOGGLE ================= */
  const toggleWishlist = async (product) => {
  if (!product || !product._id) {
    console.error("Invalid product passed to wishlist");
    return;
  }

  const token = getToken();
  if (!token) return;

  const productId = product._id;

  const prevState = [...wishlistItems];

  const exists = wishlistItems.some((item) => item._id === productId);

  // 🔥 OPTIMISTIC UPDATE
  setWishlistItems((prev) => {
    if (exists) {
      return prev.filter((item) => item._id !== productId);
    } else {
      return [...prev, { ...product }];
    }
  });

  try {
    const res = await axios.post(
      `${API}/api/wishlist/toggle`,
      { productId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // ✅ ADD ALERT HERE
    alert(res.data.message);

    // sync with backend
    await fetchWishlist();

  } catch (err) {
    console.error("Wishlist error:", err.response?.data || err.message);

    // rollback
    setWishlistItems(prevState);
  }
};



  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        toggleWishlist,
        fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
