import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  PiSquaresFourFill,
  PiShoppingCartSimpleFill,
  PiBagFill,
  PiUsersThreeFill,
  PiShapesFill,
  PiChartBarFill,
} from "react-icons/pi";
import { FaRupeeSign } from "react-icons/fa";
import { FaTag, FaSignOutAlt } from "react-icons/fa";
import { assets } from "../assets/assets";

const AdminSidebar = () => {
  const navigate = useNavigate();

  const activeLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md bg-white/20 text-white transition";
  const normalLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-white/10 text-gray-300 transition";

  // 🔴 Logout handler
  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (confirmLogout) {
      localStorage.removeItem("adminToken");

      alert("Logged out successfully");

      navigate("/a-login");
    }
  };

  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[120px] bg-black text-white py-6 px-2 flex-col items-center z-40 overflow-y-auto no-scrollbar">
      <img className="w-22 mb-6" src={assets.logo} alt="logo" />

      <nav className="flex flex-col items-center w-full gap-6 text-xs">
        <NavLink
          to="/a-dash"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <PiSquaresFourFill className="text-3xl" />
          Dashboard
        </NavLink>

        <NavLink
          to="/a-orders"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <PiShoppingCartSimpleFill className="text-3xl" />
          Orders
        </NavLink>

        <NavLink
          to="/a-products"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <PiBagFill className="text-3xl" />
          Products
        </NavLink>

        <NavLink
          to="/a-customers"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <PiUsersThreeFill className="text-3xl" />
          Customers
        </NavLink>

        <NavLink
          to="/a-category"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <PiShapesFill className="text-3xl" />
          Category
        </NavLink>

        <NavLink
          to="/a-sales"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <FaRupeeSign className="text-3xl" />
          Sales
        </NavLink>

        <NavLink
          to="/a-reports"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <PiChartBarFill className="text-3xl" />
          Reports
        </NavLink>

        <NavLink
          to="/a-coupons"
          className={({ isActive }) => (isActive ? activeLink : normalLink)}
        >
          <FaTag className="text-3xl" />
          Coupons
        </NavLink>

        {/* 🔴 Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-red-500/20 text-gray-300 hover:text-red-400 transition"
        >
          <FaSignOutAlt className="text-3xl" />
          Logout
        </button>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
