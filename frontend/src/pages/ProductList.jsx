import { useEffect, useState } from "react";
import { FiHeart, FiFilter, FiChevronDown, FiX } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import Footer from "../component/Footer";
import Navbar from "../component/Navbar";
import { useLocation } from "react-router-dom";


const ProductList = ({ category, heroImage }) => {

  const location = useLocation();

const query = new URLSearchParams(location.search);
const search = query.get("search") || "";

  const [showSort, setShowSort] = useState(false);

  const [sortOption, setSortOption] = useState("");
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const { wishlistItems, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  // Preserved Filtering & Sorting Logic
  useEffect(() => {
  let updated = [...products];

  // PRICE FILTER
  updated = updated.filter(
    (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
  );

  // 🔥 SEARCH FILTER (FIX)
  if (search.trim() !== "") {
    const words = search.toLowerCase().split(" ");

    updated = updated.filter((product) => {
      const text = `${product.name} ${product.color}`.toLowerCase();

      return words.every((word) => text.includes(word));
    });
  }

  // SORT
  if (sortOption === "lowToHigh") {
    updated.sort((a, b) => a.price - b.price);
  } else if (sortOption === "highToLow") {
    updated.sort((a, b) => b.price - a.price);
  }

  setFilteredProducts(updated);
}, [products, sortOption, priceRange, search]);

  // Preserved Fetch Logic
  useEffect(() => {
    fetchProducts();
  }, [category]);

  
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/products`);
      const data = await res.json();
      if (data.products) {
        const filtered = data.products.filter(
          (product) =>
            product.category?.toLowerCase() === category.toLowerCase(),
        );
        setProducts(filtered);
      }
    } catch (error) {
      console.error("Error fetching products", error);
    } finally {
      setLoading(false);
    }
  };

  const handleWishlistClick = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const token = localStorage.getItem("userToken");
    if (!token) {
      navigate("/login");
      return;
    }
    toggleWishlist(product);
  };

  return (
    <div className="bg-[#fcfcfc] min-h-screen font-sans text-neutral-900">
      <Navbar />

      {/* ELEGANT HERO SECTION */}
      <div className="relative w-full h-[60vh] mt-[9vh] overflow-hidden">
        <div className="absolute inset-0 bg-black/20 z-10" />
        <img
          src={heroImage}
          alt={category}
          className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
        />
      </div>

      <main className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        {/* ACTION BAR */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 pb-6 border-b border-neutral-200 gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm uppercase tracking-wider font-medium hover:text-neutral-500 transition-colors"
            >
              <FiFilter /> {showFilters ? "Hide Filters" : "Filters"}
            </button>

            <span className="hidden md:block text-sm text-neutral-500 uppercase tracking-widest font-medium">
              {filteredProducts.length} Items Found
            </span>
          </div>

          <div className="relative text-sm uppercase tracking-widest">
            {/* BUTTON */}
            <button
              onClick={() => setShowSort(!showSort)}
              className="flex items-center gap-2 font-medium focus:outline-none"
            >
              SORT BY
              <FiChevronDown className="text-neutral-400" />
            </button>

            {/* DROPDOWN */}
            {showSort && (
              <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg z-50">
                <div
                  onClick={() => {
                    setSortOption("lowToHigh");
                    setShowSort(false);
                  }}
                  className="px-4 py-2 hover:bg-black hover:text-white cursor-pointer"
                >
                  Price: Low to High
                </div>

                <div
                  onClick={() => {
                    setSortOption("highToLow");
                    setShowSort(false);
                  }}
                  className="px-4 py-2 hover:bg-black hover:text-white cursor-pointer"
                >
                  Price: High to Low
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-16">
          {/* SIDEBAR ONLY WHEN ACTIVE */}
          {showFilters && (
            <div className="w-64 hidden md:block">
              <div className="space-y-12">
                <h3 className="text-xs uppercase tracking-[0.2em] font-bold mb-6 text-neutral-400">
                  Refine By
                </h3>

                <div>
                  <h4 className="text-sm font-medium mb-4 flex justify-between">
                    Price Range
                    <span className="text-neutral-400">₹{priceRange[1]}</span>
                  </h4>

                  <input
                    type="range"
                    min="0"
                    max="10000"
                    step="500"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, Number(e.target.value)])}
                    className="w-full accent-black h-1 bg-neutral-200 rounded-lg"
                  />

                  <div className="flex justify-between mt-2 text-[10px] text-neutral-400 uppercase">
                    <span>₹0</span>
                    <span>₹10K</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCT GRID */}
          <section className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="animate-pulse space-y-4">
                    <div className="bg-neutral-100 aspect-3/4 w-full" />
                    <div className="h-4 bg-neutral-100 w-3/4" />
                    <div className="h-4 bg-neutral-100 w-1/4" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-neutral-400 space-y-4">
                <p className="text-lg italic font-serif">
                  No silhouettes found matching your criteria.
                </p>
                <button
                  onClick={() => setPriceRange([0, 10000])}
                  className="text-xs uppercase tracking-widest underline underline-offset-4 text-black"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-16">
                {filteredProducts.map((product) => {
                  const isWishlisted = wishlistItems.some(
                    (item) => item._id === product._id,
                  );

                  return (
                    <div key={product._id} className="group relative">
                      <Link
                        to={`/product/${product._id}`}
                        className="block overflow-hidden bg-neutral-50"
                      >
                        {/* Image Container with Hover Overlay */}
                        <div className="relative aspect-3/4 overflow-hidden">
                          <img
                            src={product.images?.[0]}
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-[1.5s] cubic-bezier(0.4, 0, 0.2, 1) group-hover:scale-110"
                          />

                          {/* Wishlist Button - Minimalist */}
                          <button
                            onClick={(e) => handleWishlistClick(e, product)}
                            className="absolute top-4 right-4 z-20 p-2  rounded-full shadow hover:scale-110 transition"
                          >
                            {isWishlisted ? (
                              <FaHeart className="w-4 h-4 text-red-500" />
                            ) : (
                              <FiHeart className="w-4 h-4 text-gray-700" />
                            )}
                          </button>

                          {/* Quick View / Hover State */}
                          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                          <div className="absolute bottom-0 left-0 w-full p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-white/80 backdrop-blur-md">
                            <p className="text-[10px] uppercase tracking-widest text-center font-bold">
                              Quick Details
                            </p>
                          </div>
                        </div>

                        {/* Product Info */}
                        <div className="mt-6 space-y-1">
                          <h3 className="text-xs uppercase tracking-widest font-semibold text-neutral-800 line-clamp-1">
                            {product.name}
                          </h3>
                          <div className="flex justify-between items-center">
                            <p className="text-sm font-light text-neutral-500">
                              ₹{product.price.toLocaleString()}
                            </p>
                            <span className="text-[10px] text-neutral-300 uppercase tracking-tighter">
                              New Arrival
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* MOBILE FILTER OVERLAY */}
      {showFilters && (
        <div className="fixed inset-0 z-100 bg-white flex flex-col p-8 md:hidden transition-transform">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-xl font-serif">Filters</h2>
            <button onClick={() => setShowFilters(false)}>
              <FiX size={24} />
            </button>
          </div>

          <div className="space-y-12">
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-widest font-bold">
                Price Range (Up to ₹{priceRange[1]})
              </label>
              <input
                type="range"
                min="0"
                max="10000"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([0, Number(e.target.value)])}
                className="w-full accent-black"
              />
            </div>
          </div>

          <button
            onClick={() => setShowFilters(false)}
            className="mt-auto w-full bg-black text-white py-4 uppercase tracking-[0.2em] text-xs font-bold"
          >
            Apply Filters
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductList;
