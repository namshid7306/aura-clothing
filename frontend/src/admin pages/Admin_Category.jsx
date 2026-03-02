import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  PiSquaresFourFill,
  PiShoppingCartSimpleFill,
  PiBagFill,
  PiUsersThreeFill,
  PiShapesFill,
  PiChartBarFill,
} from "react-icons/pi";
import {
  FaTags,
  FaLayerGroup,
  FaPlus,
  FaToggleOn,
  FaToggleOff,
  FaTrash,
} from "react-icons/fa";
import { assets } from "../assets/assets";
import AdminSidebar from "../component/AdminSidebar";

const Admin_Category = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  /* ================= FETCH CATEGORIES ================= */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/admin/categories`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
            },
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        setCategories(data.categories);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  /* ================= SUMMARY COUNTS ================= */
  const totalCategories = categories.length;
  const activeCategories = categories.filter(
    (c) => c.status === "active"
  ).length;
  const disabledCategories = categories.filter(
    (c) => c.status === "disabled"
  ).length;

  /* ================= ACTIONS ================= */
  const toggleStatus = async (id) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/categories/toggle/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setCategories((prev) =>
        prev.map((c) => (c._id === id ? data.category : c))
      );
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const deleteCategory = async (cat) => {
    if (cat.productCount > 0) {
      alert("Cannot delete category with products");
      return;
    }

    if (!window.confirm("Delete this category?")) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/categories/${cat._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Delete failed");

      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
    } catch (err) {
      alert("Failed to delete category");
    }
  };

  const addCategory = async () => {
    const trimmed = newCategory.trim().toLowerCase();
    if (!trimmed) return;

    // ✅ Prevent duplicates (frontend)
    if (categories.some((c) => c.name === trimmed)) {
      alert("Category already exists");
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/categories/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
          body: JSON.stringify({ name: trimmed }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setCategories((prev) => [data.category, ...prev]);
      setNewCategory("");
      setShowAddModal(false);
    } catch (err) {
      alert("Failed to add category");
    }
  };

  const activeLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md bg-white/20 text-white transition";
  const normalLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-white/10 text-gray-300 transition";

  return (
    <div className="w-full min-h-screen bg-gray-100 md:pl-[120px]">
      <AdminSidebar/>

      {/* ================= MAIN ================= */}
      <main className="flex-1 px-6 py-6 overflow-y-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Categories</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg"
          >
            <FaPlus /> Add Category
          </button>
        </div>

        {/* ================= SUMMARY ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <SummaryCard icon={<FaLayerGroup />} title="Total Categories" value={totalCategories} color="blue" />
          <SummaryCard icon={<FaTags />} title="Active Categories" value={activeCategories} color="green" />
          <SummaryCard icon={<FaTags />} title="Disabled" value={disabledCategories} color="red" />
        </div>

        {/* ================= TABLE ================= */}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          {loading ? (
            <p className="text-center py-10 text-gray-500">Loading categories...</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="py-4 px-4 text-left">Category Name</th>
                  <th className="py-4 px-4 text-center">Products</th>
                  <th className="py-4 px-4 text-center">Status</th>
                  <th className="py-4 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat._id} className="border-b hover:bg-gray-50">
                    <td className="py-4 px-4 font-medium capitalize">{cat.name}</td>
                    <td className="py-4 px-4 text-center">{cat.productCount}</td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          cat.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {cat.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
  <div className="flex justify-center gap-4 items-center">

    {/* TOGGLE STATUS */}
    {cat.status === "active" ? (
      <FaToggleOn
        className="text-green-600 text-2xl cursor-pointer hover:scale-110 transition"
        title="Disable category"
        onClick={() => toggleStatus(cat._id)}
      />
    ) : (
      <FaToggleOff
        className="text-gray-400 text-2xl cursor-pointer hover:scale-110 transition"
        title="Enable category"
        onClick={() => toggleStatus(cat._id)}
      />
    )}

    {/* DELETE (only if no products) */}
    <FaTrash
      className={`text-lg ${
        cat.productCount > 0
          ? "text-gray-300 cursor-not-allowed"
          : "text-red-400 hover:text-red-600 cursor-pointer"
      }`}
      title={
        cat.productCount > 0
          ? "Cannot delete category with products"
          : "Delete category"
      }
     onClick={() => {
  if (cat.productCount === 0) deleteCategory(cat);
}}

    />
  </div>
</td>

                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* ================= ADD MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative bg-white w-full max-w-sm rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Add Category</h3>
            <input
              type="text"
              placeholder="Category name"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full border rounded-lg px-4 py-2 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 border py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={addCategory}
                className="flex-1 bg-black text-white py-2 rounded-lg"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ================= SUMMARY CARD ================= */
const SummaryCard = ({ icon, title, value, color }) => {
  const bgColors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
  };

  const textColors = {
    blue: "text-blue-600",
    green: "text-green-600",
    red: "text-red-600",
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
      <div className={`w-12 h-12 flex items-center justify-center rounded-full ${bgColors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className={`text-2xl font-bold ${textColors[color]}`}>{value}</h3>
      </div>
    </div>
  );
};

export default Admin_Category;
