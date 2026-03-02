import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { FiUser, FiHeart, FiShoppingBag, FiMenu, FiX } from "react-icons/fi";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const Navbar = () => {
  const { wishlistItems } = useWishlist();
  const wishlistCount = wishlistItems.length;

  const { cartItems } = useCart();
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [searchProduct, setSearchProduct] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === "/";

  const darkPages = ["/wallet", "/transactions", "/men", "/women", "/kids"];
  const isDarkPage = darkPages.includes(location.pathname);

  const textColor = isDarkPage ? "text-white" : "text-black";
  const hoverColor = isDarkPage ? "hover:text-zinc-300" : "hover:text-white";
  const borderColor = isDarkPage ? "border-white/30" : "border-black";

  const bgColor = isHomePage
    ? scrolled
      ? "bg-black/20 backdrop-blur-md"
      : "bg-transparent"
    : isDarkPage
    ? "bg-black/60 backdrop-blur-xl"
    : "bg-black/20 backdrop-blur-md";

  /* SCROLL */
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* FETCH PRODUCTS */
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:4001/api/products");
        const data = await res.json();
        const extractedProducts = data?.products || data?.data || data;

        if (Array.isArray(extractedProducts)) {
          setProducts(extractedProducts);
        }
      } catch (err) {
        console.error("Failed to fetch products", err);
      }
    };

    fetchProducts();
  }, []);

  /* 🔥 FIX: sync search with URL */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchProduct(params.get("search") || "");
  }, [location.search]);

  const normalize = (text = "") =>
    text.toLowerCase().replace(/\s+/g, " ").trim();

  const getCategoryFromPath = () => {
    if (location.pathname === "/men") return "men";
    if (location.pathname === "/women") return "women";
    if (location.pathname === "/kids") return "kids";
    return null;
  };

  const currentCategory = getCategoryFromPath();

  /* SEARCH FILTER */
  const filteredProducts =
    searchProduct.trim() !== "" && currentCategory
      ? products
          .filter((product) => {
            const categoryMatch =
              normalize(product.category) === normalize(currentCategory);

            const words = normalize(searchProduct).split(" ");

            const text = normalize(
              `${product.name} ${product.color}`
            );

            return (
              categoryMatch &&
              words.every((word) => text.includes(word))
            );
          })
          .slice(0, 6)
      : [];

  /* HANDLE SEARCH */
  const handleSearchChange = (value) => {
    setSearchProduct(value);

    if (currentCategory) {
      navigate(`/${currentCategory}?search=${value}`, { replace: true });
    }
  };

  return (
    <>
      <div
        className={`fixed top-0 left-0 w-full h-[9vh] z-50 flex items-center justify-between px-4 md:px-10 transition-colors duration-300 ${bgColor}`}
      >
        {/* LEFT */}
        <div className="flex items-center gap-10">
          <img
            src={assets.logo1}
            alt="logo"
            className={`h-16 md:h-20 ${isDarkPage ? "invert" : ""}`}
          />

          <ul className="hidden md:flex gap-10 text-sm tracking-wide">
            {["/", "/men", "/women", "/kids"].map((path, index) => {
              const labels = ["HOME", "MEN", "WOMEN", "KIDS"];
              return (
                <li key={path}>
                  <NavLink
                    to={path}
                    className={({ isActive }) =>
                      isActive
                        ? `${textColor} font-semibold`
                        : `${textColor} ${hoverColor}`
                    }
                  >
                    {labels[index]}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-4 md:gap-6">

          {/* SEARCH */}
          {currentCategory && (
            <div className="relative hidden md:block">
              <input
                type="text"
                placeholder="Search"
                value={searchProduct}
                onChange={(e) => handleSearchChange(e.target.value)}
                className={`w-[180px] h-8 bg-transparent border-2 rounded-full px-4 text-sm focus:outline-none ${borderColor} ${textColor}`}
              />

              {searchProduct && (
                <div className="absolute top-10 right-0 w-72 bg-white rounded-md shadow-lg max-h-60 overflow-y-auto z-50">
                  {filteredProducts.length === 0 ? (
                    <p className="p-3 text-sm text-gray-500">
                      No products found
                    </p>
                  ) : (
                    filteredProducts.map((product) => (
                      <Link
                        key={product._id}
                        to={`/product/${product._id}`}
                        onClick={() => setSearchProduct("")}
                        className="block px-4 py-3 text-sm hover:bg-gray-100"
                      >
                        {product.name}
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ICONS */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/profile">
              <FiUser className={`text-[24px] ${textColor}`} />
            </Link>

            <Link to="/wishlist" className="relative">
              <FiHeart className={`text-[22px] ${textColor}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative">
              <FiShoppingBag className={`text-[22px] ${textColor}`} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
