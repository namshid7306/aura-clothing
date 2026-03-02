import { useEffect, useState } from "react"; // ✅ added useState
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { FiTrash2, FiHeart } from "react-icons/fi";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const navigate = useNavigate();

  const { coupon, applyCoupon, removeCoupon } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [message, setMessage] = useState("");

  const { cartItems, addToCart, decreaseQuantity, removeFromCart, updateSize } =
    useCart();

  const token = localStorage.getItem("userToken");
  const isLoggedIn = Boolean(token);

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login", { replace: true });
    }
  }, [isLoggedIn, navigate]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const shipping = cartItems.length > 0 ? 100 : 0;

  // ✅ DISCOUNT
  const discount = coupon?.discount || 0;

  // ✅ FINAL TOTAL
  const total = subtotal + shipping - discount;

  /* ================= APPLY COUPON ================= */
  const handleApplyCoupon = async () => {
    if (!couponCode) {
      setMessage("Enter coupon code");
      return;
    }

    const res = await applyCoupon(couponCode, subtotal);

    if (res.success) {
      setMessage("Coupon applied successfully");
    } else {
      setMessage(res.message); // invalid message
    }
  };

  if (!isLoggedIn) return null;

  return (
    <>
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-8 pt-32 pb-24 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* LEFT — CART ITEMS */}
        <div className="lg:col-span-2 border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm font-medium">Items</span>
            <span className="text-sm text-gray-500">{cartItems.length}</span>
          </div>

          {cartItems.length === 0 ? (
            <p className="text-sm text-gray-500">Your cart is empty</p>
          ) : (
            cartItems.map((item, index) => (
              <div
                key={index}
                className="flex gap-6 py-6 border-t first:border-t-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-28 h-36 object-cover"
                />

                <div className="flex-1 flex flex-col gap-2 text-sm">
                  <p className="font-medium uppercase">{item.name}</p>

                  <p className="text-gray-500">
                    Size:
                    <select
                      value={item.size}
                      onChange={(e) =>
                        updateSize(
                          item.id,
                          item.size,
                          e.target.value,
                          item.color
                        )
                      }
                      className="ml-2 border rounded-sm px-2 py-1 text-xs"
                    >
                      {item.availableSizes?.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </p>

                  <p className="text-gray-500">Color: {item.color}</p>

                  <div className="flex items-center gap-3 mt-2">
                    {item.quantity > 1 && (
                      <button
                        onClick={() =>
                          decreaseQuantity(
                            item.id,
                            item.size,
                            item.color,
                            item.quantity
                          )
                        }
                        className="w-6 h-6 border rounded-md flex items-center justify-center"
                      >
                        −
                      </button>
                    )}

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        addToCart(
                          {
                            _id: item.id,
                            name: item.name,
                            price: item.price,
                            images: [item.image],
                            stock: item.inStock ? "in_stock" : "out_of_stock",
                          },
                          item.size,
                          item.color
                        )
                      }
                      className="w-6 h-6 border rounded-md flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <button
                      onClick={() => {
                        const confirmDelete = window.confirm(
                          "Are you sure you want to remove this item?"
                        );

                        if (confirmDelete) {
                          removeFromCart(item.id, item.size, item.color);
                        }
                      }}
                      className="flex items-center gap-1 hover:text-black"
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>
                </div>

                <div className="text-right text-sm min-w-[100px]">
                  <p
                    className={`mb-1 ${
                      item.inStock ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {item.inStock ? "In Stock" : "Out of Stock"}
                  </p>

                  <p className="font-medium">
                    ₹ {(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* RIGHT — ORDER SUMMARY */}
        <div className="border rounded-xl p-6 h-fit sticky top-32">
          <h2 className="text-sm font-medium mb-6">Order summary</h2>

          {/* ================= COUPON ================= */}
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) =>
                setCouponCode(e.target.value.toUpperCase())
              }
              placeholder="Discount code"
              className="flex-1 border rounded-lg px-3 py-2 text-sm"
            />

            <button
              onClick={handleApplyCoupon}
              className="border rounded-lg px-4 text-sm hover:bg-black hover:text-white"
            >
              Apply
            </button>
          </div>

          {/* MESSAGE */}
          {message && (
            <p
              className={`text-xs mb-2 ${
                coupon ? "text-green-600" : "text-red-500"
              }`}
            >
              {message}
            </p>
          )}

          {/* APPLIED COUPON */}
          {coupon && (
            <div className="flex justify-between text-green-600 text-xs mb-4">
              <span>Coupon: {coupon.code}</span>
              <button onClick={removeCoupon}>Remove</button>
            </div>
          )}

          <div className="text-sm space-y-3 border-b pb-4">
            <div className="flex justify-between">
              <span>Sub-total</span>
              <span>₹ {subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Shipping</span>
              <span>₹ {shipping.toFixed(2)}</span>
            </div>

            {/* DISCOUNT */}
            {coupon && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-₹ {discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Tax</span>
              <span>₹ 0.00</span>
            </div>
          </div>

          <div className="flex justify-between text-sm font-medium py-4">
            <span>Total</span>
            <span>₹ {total.toFixed(2)}</span>
          </div>

          <button
            disabled={cartItems.length === 0}
            onClick={() => navigate("/checkout")}
            className="w-full border py-3 text-sm mb-3 disabled:opacity-50 hover:bg-gray-700 hover:text-white transition"
          >
            Continue to Checkout
          </button>

          <button className="w-full bg-black text-white py-3 text-sm hover:bg-gray-900">
            Continue shopping
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Cart;
