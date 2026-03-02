import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  PiSquaresFourFill,
  PiShoppingCartSimpleFill,
  PiBagFill,
  PiUsersThreeFill,
  PiShapesFill,
  PiChartBarFill,
} from "react-icons/pi";
import { FaBars, FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { assets } from "../assets/assets";
import AdminSidebar from "../component/AdminSidebar";

const Admin_Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [productColor, setProductColor] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://127.0.0.1:4001/api/admin/products", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
            "Cache-Control": "no-cache",
          },
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        setProducts(data.products);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [imageFile, setImageFile] = useState([]);
  const [productName, setProductName] = useState("");
  const [productSku, setProductSku] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productStatus, setProductStatus] = useState("Active");

  const [productSizes, setProductSizes] = useState([]);
  const [imageReplacements, setImageReplacements] = useState({});
  const [productDescription, setProductDescription] = useState("");
  const [productQuantity, setProductQuantity] = useState(0);

  // SEARCH / SORT / FILTER STATES
  const [searchTerm, setSearchTerm] = useState("");
  const [sortCategory, setSortCategory] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const filteredProducts = products
  // 🔍 SEARCH (name or SKU)
  .filter(
    (product) =>
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // 🗂 CATEGORY FILTER
  .filter((product) =>
    sortCategory === "All" ? true : product.category === sortCategory
  )

  // 📦 STOCK / STATUS FILTER
  .filter((product) => {
    if (filterStatus === "In Stock") return product.stock === "in_stock";
    if (filterStatus === "Low Stock") return product.stock === "low_stock";
    if (filterStatus === "Out of Stock")
      return product.stock === "out_of_stock";
    if (filterStatus === "Active") return product.status === "active";
    if (filterStatus === "Disabled") return product.status === "inactive";
    return true;
  });


  const activeLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md bg-white/20 text-white transition";
  const normalLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-white/10 text-gray-300 transition";

  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);

  const uploadToCloudinary = async (files) => {
    const uploadPromises = files.map(async (file) => {
      if (!file) {
        throw new Error("Invalid image file");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "admin_products");

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/dgadnuyo4/image/upload",
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Cloudinary upload error:", errorText);
        throw new Error("Cloudinary upload failed");
      }

      const data = await response.json();

      if (!data.secure_url) {
        throw new Error("Cloudinary did not return secure_url");
      }

      return data.secure_url;
    });

    return Promise.all(uploadPromises);
  };

  const handleSoftDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/products/delete/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Remove product from UI instantly
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      alert("Failed to delete product");
      console.error(error);
    }
  };

  const handleSave = async () => {
    try {
      // ✅ Required field validation
      if (!productName || !productPrice) {
        alert("Product name and price are required");
        return;
      }

      if (
        productQuantity === "" ||
        productQuantity === null ||
        productQuantity < 0
      ) {
        alert("Please enter a valid quantity");
        return;
      }

      if (!imageFile || imageFile.length === 0) {
        alert("Please select at least one image");
        return;
      }

      if (imageFile.length > 4) {
        alert("You can upload a maximum of 4 images");
        return;
      }

      // ✅ Derive stock from quantity
      const derivedStock =
        Number(productQuantity) === 0 ? "out of stock" : "in stock";

      // 1️⃣ Upload images
      const imageUrls = await uploadToCloudinary(imageFile);

      // 2️⃣ Send product to backend
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/products/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
          body: JSON.stringify({
            name: productName,
            sku: productSku,
            category: productCategory.toLowerCase(), // ✅
            price: Number(productPrice),
            quantity: Number(productQuantity),
            status: productStatus.toLowerCase(), // ✅
            description: productDescription,
            images: imageUrls,
            sizes: productSizes.map((s) => s.toLowerCase()), // ✅
            color: productColor.toLowerCase(),
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add product");

      // 3️⃣ Update UI
      setProducts((prev) => [data.product, ...prev]);

      alert("Product added successfully");
      closeModal();

      setImageFile([]);
      setProductName("");
      setProductSku("");
      setProductPrice("");
      setProductQuantity(0);
      setProductStatus("Active");
      setProductDescription("");
      setProductColor("");
      setProductSizes([]);
    } catch (error) {
      console.error(error);
      alert("Error adding product");
    }
  };

  // ================= SUMMARY COUNTS =================
const totalProducts = products.length;

const activeProducts = products.filter(
  (p) => p.status === "active"
).length;

const lowStockProducts = products.filter(
  (p) => p.stock === "low_stock"
).length;

const outOfStockProducts = products.filter(
  (p) => p.stock === "out_of_stock"
).length;

const [categories, setCategories] = useState([]);

useEffect(() => {
  const fetchCategories = async () => {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/api/admin/categories`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      }
    );
    const data = await res.json();
    setCategories(data.categories.filter(c => c.status === "active"));
  };

  fetchCategories();
}, []);

  return (
    <div className="w-full min-h-screen bg-gray-100 md:pl-[120px]">
      <AdminSidebar/>
      {/* ================= MAIN ================= */}
      <main className="flex-1 px-6 py-6 overflow-y-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Manage Products</h2>

          <div className="flex items-center gap-4">
            <button
              onClick={openModal}
              className="hidden md:flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg"
            >
              <FaPlus /> Add Product
            </button>
            <FaBars
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-2xl cursor-pointer"
            />
          </div>
        </div>

        {/* ================= SUMMARY CARDS ================= */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  <StatCard
    title="Total Products"
    value={totalProducts}
    desc="All inventory items"
  />

  <StatCard
    title="Active Products"
    value={activeProducts}
    desc="Currently selling"
  />

  <StatCard
    title="Low Stock"
    value={lowStockProducts}
    desc="Less than 10 items"
  />

  <StatCard
    title="Out of Stock"
    value={outOfStockProducts}
    desc="Need restocking"
  />
</div>



        {/* ================= SEARCH / SORT / FILTER ================= */}
        <div className="w-full flex flex-col md:flex-row gap-4 mb-4">
          {/* Search */}
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="
      w-full md:flex-1
      border border-gray-300
      rounded-xl
      px-4 py-3
      text-sm
      focus:outline-none focus:ring-1 focus:ring-black
    "
          />

          {/* Category Sort */}
          <select
            value={sortCategory}
            onChange={(e) => setSortCategory(e.target.value)}
            className="
      w-full md:w-56
      border border-gray-300
      rounded-xl
      px-4 py-3
      text-sm
      focus:outline-none focus:ring-1 focus:ring-black
    "
          >
            <option value="All">All Categories</option>
<option value="men">Men</option>
<option value="women">Women</option>
<option value="kids">Kids</option>

          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="
      w-full md:w-56
      border border-gray-300
      rounded-xl
      px-4 py-3
      text-sm
      focus:outline-none focus:ring-1 focus:ring-black
    "
          >
            <option value="All">All Products</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Active">Active</option>
            <option value="Disabled">Disabled</option>
          </select>
        </div>

        {/* ================= PRODUCTS TABLE ================= */}
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-4 px-3 text-center">Image</th>
              <th className="py-4 px-3 text-left">Name</th>
              <th className="py-4 px-3 text-center">Product Id</th>
              <th className="py-4 px-3 text-center">Category</th>
              <th className="py-4 px-3 text-center">Price</th>
              <th className="py-4 px-3 text-center">Stock</th>
              <th className="py-4 px-3 text-center">Status</th>
              <th className="py-4 px-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.map((product) => (
              <tr
                key={product._id}
                className="border-b hover:bg-gray-50 transition"
              >
                {/* Image */}
                <td className="py-4 px-3 align-middle text-center">
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-12 h-12 object-cover rounded-lg mx-auto"
                  />
                </td>

                {/* Name */}
                <td className="py-4 px-3 align-middle text-left font-medium">
                  {product.name}
                </td>

                {/* Product ID */}
                <td className="py-4 px-3 align-middle text-center">
                  {product.sku}
                </td>

                {/* Category */}
                <td className="py-4 px-3 align-middle text-center">
                  {product.category}
                </td>

                {/* Price */}
                <td className="py-4 px-3 align-middle text-center">
                  ₹{product.price}
                </td>

                {/* Stock */}
                <td className="py-4 px-3 align-middle text-center">
                  {product.stock === "in_stock"
                    ? "In Stock"
                    : product.stock === "low_stock"
                      ? "Low Stock"
                      : "Out of Stock"}
                </td>

                {/* Status */}
                <td className="py-4 px-3 align-middle text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium inline-block
              ${
                product.status === "active"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
                  >
                    {product.status === "active" ? "Active" : "Inactive"}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-4 px-3 align-middle text-center">
                  <div className="flex justify-center gap-4">
                    <FaEye
                      className="cursor-pointer hover:text-blue-600 text-lg text-blue-300"
                      onClick={() => {
                        setSelectedProduct(product);
                        setShowViewModal(true);
                        setIsEditing(false);
                      }}
                    />

                    <FaTrash
                      onClick={() => handleSoftDelete(product._id)}
                      className="cursor-pointer hover:text-red-600 text-red-300"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>

      {/* ================= ADD PRODUCT MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />

          {/* Modal */}
          <div
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl z-10
                 max-h-[75vh] flex flex-col"
          >
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-xl text-gray-500 hover:text-black"
            >
              ✕
            </button>

            {/* Header */}
            <h2 className="text-2xl font-bold px-6 pt-6 pb-3">Add Product</h2>

            {/* Scrollable Content */}
            <div className="grid gap-4 px-6 pb-6 overflow-y-auto">
              {/* Product Image */}
              {/* Product Images (Max 4) */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Product Images (max 4)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="mt-1 w-full border border-gray-300 rounded-lg p-2"
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    if (files.length > 4) {
                      alert("You can upload maximum 4 images");
                      return;
                    }
                    setImageFile(files);
                  }}
                />
              </div>

              {/* Product Name */}
              <input
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="Product Name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />

              {/* SKU */}
              <input
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="Product Id"
                value={productSku}
                onChange={(e) => setProductSku(e.target.value)}
              />

              {/* Category */}
<select
  className="w-full border border-gray-300 rounded-lg p-3"
  value={productCategory}
  onChange={(e) => setProductCategory(e.target.value)}
  required
>
  <option value="">Select Category</option>

  {categories.map((cat) => (
    <option key={cat._id} value={cat.name}>
      {cat.name}
    </option>
  ))}
</select>


              {/* Price */}
              <input
                type="number"
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="Price"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
              />

              {/* Quantity */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg p-3"
                  placeholder="Available quantity"
                  value={productQuantity}
                  onChange={(e) => setProductQuantity(Number(e.target.value))}
                />
              </div>

              {/* Available Sizes */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Available Sizes
                </p>

                <div className="flex flex-wrap gap-3">
                  {["XS", "S", "M", "L", "XL","XXL"].map((size) => (
                    <label
                      key={size}
                      className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        className="accent-black"
                        checked={productSizes.includes(size)}
                        onChange={(e) => {
                          setProductSizes(
                            (prev) =>
                              e.target.checked
                                ? [...prev, size] // ✅ add
                                : prev.filter((s) => s !== size), // ✅ remove
                          );
                        }}
                      />
                      {size}
                    </label>
                  ))}
                </div>
              </div>

              {/* Product Color */}
<div>
  <label className="text-sm font-medium text-gray-700 mb-1 block">
    Product Color
  </label>
  <input
    type="text"
    placeholder="e.g. Black"
    value={productColor}
    onChange={(e) => setProductColor(e.target.value)}
    className="w-full border border-gray-300 rounded-lg p-3"
  />
</div>

              {/* Product Description */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Product Description
                </label>
                <textarea
                  rows="5"
                  className="w-full border border-gray-300 rounded-lg p-3 resize-none focus:border-black focus:ring-2 focus:ring-black/20 outline-none"
                  placeholder="Product description..."
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                />
              </div>

              {/* Save Button */}
              <button
                onClick={handleSave}
                className="mt-3 w-full bg-black text-white py-3 rounded-xl text-lg hover:bg-gray-900 transition"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= VIEW / UPDATE PRODUCT MODAL ================= */}
      {showViewModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setShowViewModal(false);
              setIsEditing(false);
            }}
          />

          {/* Modal */}
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl z-10 max-h-[80vh] overflow-y-auto">
            {/* Close */}
            <button
              onClick={() => {
                setShowViewModal(false);
                setIsEditing(false);
              }}
              className="absolute top-4 right-4 text-xl text-gray-500 hover:text-black"
            >
              ✕
            </button>

            <div className="p-6 space-y-5">
              <h2 className="text-2xl font-bold">
                {isEditing ? "Update Product" : "View Product"}
              </h2>

              {/* ================= IMAGES ================= */}
              <div>
                <label className="text-sm font-medium">Product Images</label>

                <div className="flex gap-3 mt-2 flex-wrap">
                  {selectedProduct.images?.map((img, index) => (
                    <div key={index} className="relative">
                      <img
                        src={img}
                        className="w-20 h-20 object-cover rounded-lg border"
                      />

                      {imageReplacements[index] && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="bg-gray-400 text-white text-xs px-3 py-1 rounded-md">
                            Changed
                          </span>
                        </span>
                      )}

                      {isEditing && (
                        <label className="absolute inset-0 bg-black/50 text-white text-xs flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer rounded-lg">
                          Replace
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (!file) return;

                              const previewUrl = URL.createObjectURL(file);

                              // 🔹 Update image preview instantly
                              setSelectedProduct((prev) => {
                                const updatedImages = [...prev.images];
                                updatedImages[index] = previewUrl;
                                return { ...prev, images: updatedImages };
                              });

                              // 🔹 Store actual file for upload on save
                              setImageReplacements((prev) => ({
                                ...prev,
                                [index]: file,
                              }));
                            }}
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ================= NAME ================= */}
              <div>
                <label className="text-sm font-medium">Product Name</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  disabled={!isEditing}
                  value={selectedProduct.name}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              {/* ================= SKU ================= */}
              <div>
                <label className="text-sm font-medium">Product ID (SKU)</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  disabled={!isEditing}
                  value={selectedProduct.sku}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      sku: e.target.value,
                    })
                  }
                />
              </div>

              {/* ================= CATEGORY ================= */}
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  className="w-full border rounded-lg p-3 mt-1"
                  disabled={!isEditing}
                  value={selectedProduct.category}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      category: e.target.value,
                    })
                  }
                >
                  <option>Women</option>
                  <option>Men</option>
                  <option>Kids</option>
                </select>
              </div>

              {/* ================= PRICE ================= */}
              <div>
                <label className="text-sm font-medium">Price</label>
                <input
                  type="number"
                  className="w-full border rounded-lg p-3 mt-1"
                  disabled={!isEditing}
                  value={selectedProduct.price}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      price: e.target.value,
                    })
                  }
                />
              </div>

              {/* ================= QUANTITY ================= */}
              <div>
                <label className="text-sm font-medium">Quantity</label>
                <input
                  type="number"
                  min="0"
                  className="w-full border rounded-lg p-3 mt-1"
                  disabled={!isEditing}
                  value={selectedProduct.quantity ?? ""}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      quantity: Number(e.target.value),
                    })
                  }
                />
              </div>

              {/* ================= SIZES ================= */}
              <div>
                <label className="text-sm font-medium">Available Sizes</label>
                <div className="flex flex-wrap gap-3 mt-2">
                  {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                    <label
                      key={size}
                      className="flex items-center gap-2 border rounded-lg px-3 py-2"
                    >
                      <input
                        type="checkbox"
                        disabled={!isEditing}
                        checked={selectedProduct.sizes?.includes(
                          size.toLowerCase(),
                        )}
                        onChange={(e) => {
                          if (!isEditing) return;

                          setSelectedProduct((prev) => ({
                            ...prev,
                            sizes: e.target.checked
                              ? [...(prev.sizes || []), size.toLowerCase()]
                              : prev.sizes.filter(
                                  (s) => s !== size.toLowerCase(),
                                ),
                          }));
                        }}
                      />
                      {size}
                    </label>
                  ))}
                </div>
              </div>

              {/* COLOR */}
<div>
  <label className="text-sm font-medium">Product Color</label>
  <input
    className="w-full border rounded-lg p-3 mt-1"
    disabled={!isEditing}
    value={selectedProduct.color || ""}
    onChange={(e) =>
      setSelectedProduct({
        ...selectedProduct,
        color: e.target.value,
      })
    }
  />
</div>


              {/* ================= STATUS ================= */}
              <div>
                <label className="text-sm font-medium">Status</label>
                <select
                  className="w-full border rounded-lg p-3 mt-1"
                  disabled={!isEditing}
                  value={selectedProduct.status}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      status: e.target.value,
                    })
                  }
                >
                  <option>Active</option>
                  <option>Disabled</option>
                </select>
              </div>

              {/* ================= DESCRIPTION ================= */}
              <div>
                <label className="text-sm font-medium">
                  Product Description
                </label>
                <textarea
                  rows="4"
                  className="w-full border rounded-lg p-3 mt-1 resize-none"
                  disabled={!isEditing}
                  value={selectedProduct.description || ""}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              {/* ================= ACTION BUTTON ================= */}
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-black text-white py-3 rounded-xl"
                >
                  Update Product
                </button>
              ) : (
                <button
                  onClick={async () => {
                    try {
                      let finalImages = [...selectedProduct.images];

                      // 1️⃣ Upload ONLY replaced images
                      for (const index in imageReplacements) {
                        const file = imageReplacements[index];

                        const uploadedUrl = await uploadToCloudinary([file]);
                        finalImages[index] = uploadedUrl[0];
                      }

                      const derivedStock =
                        Number(selectedProduct.quantity) === 0
                          ? "out_of_stock"
                          : "in_stock";

                      // 2️⃣ Send updated product to backend
                      const res = await fetch(
                        `${
                          import.meta.env.VITE_API_URL
                        }/api/admin/products/update/${selectedProduct._id}`,
                        {
                          method: "PUT",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem(
                              "adminToken",
                            )}`,
                          },
                          body: JSON.stringify({
                            name: selectedProduct.name,
                            sku: selectedProduct.sku,
                            category: selectedProduct.category.toLowerCase(), 
                            price: Number(selectedProduct.price),
                            quantity: Number(selectedProduct.quantity),
                            stock: derivedStock,
                            status: selectedProduct.status.toLowerCase(), 
                            description: selectedProduct.description,
                            sizes: selectedProduct.sizes?.map((s) =>
                              s.toLowerCase(),), 
                            color: selectedProduct.color.toLowerCase(), 
                            images: finalImages,
                          }),
                        },
                      );

                      const data = await res.json();
                      if (!res.ok) throw new Error(data.message);

                      // 3️⃣ Update UI instantly
                      setProducts((prev) =>
                        prev.map((p) =>
                          p._id === selectedProduct._id ? data.product : p,
                        ),
                      );

                      alert("Product Updated Successfully");

                      // 4️⃣ Cleanup
                      setImageReplacements({});
                      setShowViewModal(false);
                      setIsEditing(false);
                    } catch (err) {
                      console.error(err);
                      alert("Failed to update product");
                    }
                  }}
                  className="w-full bg-black text-white py-3 rounded-xl"
                >
                  Save Changes
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ================= STAT CARD COMPONENT ================= */
const StatCard = ({ title, value, desc }) => (
  <div className="bg-white rounded-2xl shadow p-6">
    <h4 className="text-sm text-gray-500">{title}</h4>
    <p className="text-3xl font-bold mt-2">{value}</p>
    <p className="text-xs text-gray-400 mt-1">{desc}</p>
  </div>
);

export default Admin_Products;
