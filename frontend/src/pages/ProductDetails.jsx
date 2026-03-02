import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviews, setReviews] = useState([]);

  const { addToCart } = useCart();
  const { wishlistItems, toggleWishlist } = useWishlist();

  const SIZE_ORDER = ["xs", "s", "m", "l", "xl", "xxl"];

  // ================= FETCH REVIEWS =================
const fetchReviews = async () => {
  try {
    const res = await fetch(`${API}/api/feedbacks/product/${id}`);

    if (!res.ok) {
      console.error("Failed to fetch reviews");
      return;
    }

    const data = await res.json();
    setReviews(data);
  } catch (err) {
    console.log(err);
  }
};

  /* ================= FETCH PRODUCT ================= */
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API}/api/products/${id}`);
        const data = await res.json();
        setProduct(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProduct();
    fetchReviews();
  }, [id, API]);

  /* ================= CHECK WISHLIST ================= */
  const isWishlisted =
    product &&
    wishlistItems.some((item) => item._id === product._id);

  /* ================= HANDLE WISHLIST ================= */
  const handleWishlist = () => {
    const token = localStorage.getItem("userToken");

    if (!token) {
      navigate("/login");
      return;
    }

    toggleWishlist(product);
  };

  /* ================= BUY NOW ================= */
  const handlePurchase = () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }

    const token = localStorage.getItem("userToken");
    if (!token) {
      navigate("/login");
      return;
    }

    navigate("/checkout", {
      state: {
        type: "buy-now",
        product,
        quantity: 1,
        size: selectedSize,
        color: product.color,
      },
    });
  };

  

// ================= SUBMIT REVIEW =================
const submitReview = async () => {
  const token = localStorage.getItem("userToken");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token) {
    navigate("/login");
    return;
  }

  if (!rating || !reviewText) {
  alert("Please add rating and review");
  return;
}

  try {
    await fetch(`${API}/api/feedbacks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user: user?.name, 
        email: user?.email,
        productId: id,
        productName: product.name,
        rating,
        message: reviewText,
      }),
    });

    alert("Review added!");
    setShowReviewModal(false);
    setRating(0);
    setReviewText("");

    fetchReviews(); // refresh reviews
  } catch (err) {
    console.log(err);
  }
};

  if (!product) {
    return <p className="text-center py-24">Loading...</p>;
  }

  return (
    <>
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-8 pt-32 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-24">
        {/* LEFT — IMAGES */}
        <div className="flex flex-col gap-10">
          {product.images.map((img, index) => (
            <img
              key={index}
              src={img}
              alt={`${product.name}-${index}`}
              className="w-full object-cover"
            />
          ))}
        </div>

        {/* RIGHT — DETAILS */}
        <div className="flex flex-col gap-6 max-w-md sticky top-32 self-start">
          {/* TITLE */}
          <div className="flex justify-between items-center">
            <h1 className="text-xl uppercase tracking-wide font-medium">
              {product.name}
            </h1>

            <button onClick={handleWishlist}>
              {isWishlisted ? (
                <FaHeart className="text-xl text-red-500" />
              ) : (
                <FiHeart className="text-xl" />
              )}
            </button>
          </div>

          {/* PRICE */}
          <p className="text-lg font-medium">₹ {product.price}</p>
          <p className="text-sm text-gray-500">
            MRP inclusive of all taxes
          </p>

          {/* STOCK */}
          <p className="text-sm">
            Availability:{" "}
            <span className="font-medium">
              {product.stock === "in_stock"
                ? "In Stock"
                : "Out of Stock"}
            </span>
          </p>

          {/* COLOR */}
          <p className="text-sm">
            Color:{" "}
            <span className="font-medium capitalize">
              {product.color}
            </span>
          </p>

          {/* SIZE */}
          <div>
            <p className="text-sm mb-3">Size</p>
            <div className="grid grid-cols-5 gap-2">
              {[...product.sizes]
                .sort(
                  (a, b) =>
                    SIZE_ORDER.indexOf(a) -
                    SIZE_ORDER.indexOf(b)
                )
                .map((size) => (
                  <button
                    key={size}
                    onClick={() =>
                      setSelectedSize((prev) =>
                        prev === size ? null : size
                      )
                    }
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

            <button
              onClick={() => setShowSizeGuide(true)}
              className="text-xs underline mt-2 text-gray-500"
            >
              Size Guide
            </button>
          </div>

          {/* ADD TO CART */}
          <button
            onClick={async () => {
              if (!selectedSize) {
                alert("Please select a size");
                return;
              }

              const token = localStorage.getItem("userToken");
              if (!token) {
                navigate("/login");
                return;
              }

              await addToCart(product, selectedSize, product.color);
              alert("Added to cart successfully");
            }}
            className="w-full border border-black py-4 mt-6 hover:bg-gray-800 hover:text-white"
          >
            ADD TO CART
          </button>

          {/* PURCHASE */}
          <button
            onClick={handlePurchase}
            className="w-full bg-black text-white py-4 hover:bg-gray-900"
          >
            PURCHASE
          </button>

          {/* DESCRIPTION */}
          <p className="pt-10 text-sm text-gray-600">
            {product.description}
          </p>

          <button
  onClick={() => setShowReviewModal(true)}
  className="border py-3 mt-4 w-full"
>
  Write a Review
</button>
<div className="mt-12">
  <h3 className="text-lg font-semibold mb-4">Customer Reviews</h3>

  {reviews.length === 0 && (
    <p className="text-gray-500 text-sm">No reviews yet</p>
  )}

  {reviews.map((rev) => (
    <div key={rev._id} className="border-b py-4">
      <p className="font-medium">{rev.user}</p>

      <p className="text-yellow-500">
        {"★".repeat(rev.rating)}
      </p>

      <p className="text-sm text-gray-600">
        {rev.message}
      </p>
    </div>
  ))}
</div>
        </div>
      </div>
            {/* ================= SIZE GUIDE MODAL ================= */}
{showSizeGuide && (
  <>
    {/* BACKDROP */}
    <div
      className="fixed inset-0 bg-black/50 z-40"
      onClick={() => setShowSizeGuide(false)}
    />

    {/* MODAL */}
    <div className="fixed bottom-0 left-0 w-full bg-white z-50 rounded-t-2xl shadow-lg animate-slideUp max-h-[80vh] overflow-y-auto">
      
      {/* HEADER */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-sm font-semibold uppercase">
          Size Guide
        </h2>
        <button onClick={() => setShowSizeGuide(false)}>
          ✕
        </button>
      </div>

      {/* CONTENT */}
      <div className="p-6 space-y-6 text-sm">
        
        <p className="text-gray-600">
          Find your perfect fit using the guide below.
        </p>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-center border">
            <thead>
              <tr className="bg-gray-100 text-xs">
                <th className="p-3 border">Size</th>
                <th className="p-3 border">Chest (in)</th>
                <th className="p-3 border">Waist (in)</th>
                <th className="p-3 border">Length (in)</th>
              </tr>
            </thead>

            <tbody>
              {[
                { size: "XS", chest: 34, waist: 28, length: 26 },
                { size: "S", chest: 36, waist: 30, length: 27 },
                { size: "M", chest: 38, waist: 32, length: 28 },
                { size: "L", chest: 40, waist: 34, length: 29 },
                { size: "XL", chest: 42, waist: 36, length: 30 },
                { size: "XXL", chest: 44, waist: 38, length: 31 },
              ].map((row) => (
                <tr key={row.size}>
                  <td className="p-3 border font-medium">
                    {row.size}
                  </td>
                  <td className="p-3 border">{row.chest}</td>
                  <td className="p-3 border">{row.waist}</td>
                  <td className="p-3 border">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* NOTE */}
        <p className="text-xs text-gray-500">
          * Measurements may vary slightly depending on fabric and fit.
        </p>
      </div>
    </div>
  </>
)}
{showReviewModal && (
  <>
    <div
      className="fixed inset-0 bg-black/50 z-40"
      onClick={() => setShowReviewModal(false)}
    />

    <div className="fixed bottom-0 left-0 w-full bg-white z-50 p-6 rounded-t-xl">
      <h2 className="text-lg font-semibold mb-4">Write Review</h2>

      {/* Rating */}
      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={() => setRating(star)}
            className={`cursor-pointer text-xl ${
              rating >= star ? "text-yellow-500" : "text-gray-300"
            }`}
          >
            ★
          </span>
        ))}
      </div>

      {/* Text */}
      <textarea
        value={reviewText}
        onChange={(e) => setReviewText(e.target.value)}
        placeholder="Write your feedback..."
        className="w-full border p-3 mb-4"
      />

      <button
        onClick={submitReview}
        className="bg-black text-white px-4 py-2"
      >
        Submit
      </button>
    </div>
  </>
)}
      <Footer />
    </>
  );
};

export default ProductDetails;
