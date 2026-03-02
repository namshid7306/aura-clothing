import React, { useEffect, useState } from "react";
import { FiTrash2, FiShoppingBag, FiX } from "react-icons/fi";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";

const SIZE_ORDER = ["xs", "s", "m", "l", "xl", "xxl"];

const Wishlist = () => {
  const goToProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("userToken");

  /* ================= AUTH ================= */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ================= REMOVE ================= */
  const removeFromWishlist = async (product) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this item from wishlist?",
    );

    if (!confirmDelete) return;

    try {
      await toggleWishlist(product); // ✅ FIXED
    } catch (error) {
      console.error("Remove wishlist error", error);
    }
  };

  /* ================= OPEN DRAWER ================= */
  const openDrawer = (product) => {
    setSelectedProduct(product);
    setSelectedSize(null);
    setDrawerOpen(true);
  };

  /* ================= ADD TO CART ================= */
  const confirmAddToCart = async () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }

    try {
      await addToCart(selectedProduct, selectedSize, selectedProduct.color);

      alert("Product added to cart");

      // remove from wishlist
      await toggleWishlist(selectedProduct); // ✅ FIXED

      setDrawerOpen(false);
    } catch (error) {
      console.error("Add to cart failed", error);
    }
  };

  return (
    <>
      <Navbar />

      <div className="px-8 md:px-8 pt-32 pb-12 relative">
        <h2 className="text-5xl font-bold mb-8">FAVOURITES</h2>

        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {wishlistItems.map((product, index) => (
              <div
                key={product._id || index} // ✅ FIXED
                className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition"
              >
                {/* IMAGE */}
                <div
                  className="relative aspect-3/4 bg-gray-100 cursor-pointer"
                  onClick={() => goToProduct(product._id)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromWishlist(product);
                    }}
                    className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white rounded-full shadow hover:bg-black hover:text-white transition"
                  >
                    <FiTrash2 size={16} />
                  </button>

                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* INFO */}
                <div className="p-4">
                  <h3 className="text-sm font-medium">{product.name}</h3>
                  <p className="text-sm font-semibold mt-1">
                    ₹ {product.price}
                  </p>

                  <button
                    onClick={() => openDrawer(product)}
                    className="mt-4 w-full flex items-center justify-center gap-2 border rounded-sm py-2 text-sm hover:bg-black hover:text-white transition"
                  >
                    <FiShoppingBag />
                    Add to cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4">
            <p className="text-black">0 Items</p>
            <p className="text-black">
              Tap the heart icon on items to save them here.
            </p>

            <button
              onClick={() => (window.location.href = "/")}
              className="border border-black px-24 py-3 text-md hover:bg-black hover:text-white transition"
            >
              Explore Aura Fashion
            </button>
          </div>
        )}
      </div>

      {/* ================= DRAWER ================= */}
      {drawerOpen && selectedProduct && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setDrawerOpen(false)}
          />

          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-sm font-medium uppercase">Select Size</h3>
              <button onClick={() => setDrawerOpen(false)}>
                <FiX size={20} />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <img
                src={selectedProduct.images?.[0]}
                alt={selectedProduct.name}
                className="w-full aspect-3/4 object-cover mb-4"
              />

              <p className="text-sm font-medium mb-1">{selectedProduct.name}</p>
              <p className="text-sm font-semibold mb-4">
                ₹ {selectedProduct.price}
              </p>

              {Array.isArray(selectedProduct.sizes) &&
              selectedProduct.sizes.length > 0 ? (
                <div className="grid grid-cols-5 gap-2">
                  {[...selectedProduct.sizes]
                    .sort(
                      (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
                    )
                    .map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-12 border text-sm ${
                          selectedSize === size
                            ? "border-black"
                            : "border-gray-300"
                        }`}
                      >
                        {size.toUpperCase()}
                      </button>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No sizes available</p>
              )}
            </div>

            <div className="p-4 border-t">
              <button
                onClick={confirmAddToCart}
                className="w-full bg-black text-white py-3 text-sm"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </>
      )}

      <Footer />
    </>
  );
};

export default Wishlist;
