import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaBox,
  FaShoppingCart,
  FaUsers,
  FaRupeeSign,
  FaBars,
} from "react-icons/fa";

import AdminSidebar from "../component/AdminSidebar";

/* ================= API BASE ================= */
const API = "http://localhost:4001";

const Admin_Dashboard = () => {
  /* ================= STATE ================= */
  const [stats, setStats] = useState({
    totalOrders: 0,
    revenue: 0,
    products: 0,
    users: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        // 🔹 Get stats (products, users, totalOrders)
        const statsRes = await axios.get(`${API}/api/admin/stats`);

        // 🔹 Get recent orders (for table)
        const recentRes = await axios.get(
          `${API}/api/admin/recent-orders`
        );

        // 🔹 Get ALL orders (for revenue calculation)
        const ordersRes = await axios.get(
          `${API}/api/orders/admin/all`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("STATS:", statsRes.data);
        console.log("ALL ORDERS:", ordersRes.data);

        const allOrders = ordersRes.data.orders || [];

        // 🔥 FIX: calculate revenue from ALL orders (same as sales page)
        const revenue = allOrders.reduce(
          (sum, order) => sum + (order.totalAmount || 0),
          0
        );

        setStats({
          totalOrders: statsRes.data.totalOrders || allOrders.length,
          revenue,
          products: statsRes.data.products || 0,
          users: statsRes.data.users || 0,
        });

        setRecentOrders(Array.isArray(recentRes.data) ? recentRes.data : []);
      } catch (error) {
        console.error("Dashboard data error:", error);
        setRecentOrders([]);
      }
    };

    fetchDashboardData();
  }, []);

  /* ================= STYLES ================= */
  const activeLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md bg-white/20 text-white transition";
  const normalLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-white/10 text-gray-300 transition";

  return (
    <div className="w-full min-h-screen bg-gray-100 md:pl-[120px]">
      <AdminSidebar />

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 px-4 sm:px-6 md:px-8 py-4">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
          <FaBars
            onClick={() => setMobileMenuOpen(true)}
            className="text-2xl text-gray-600 cursor-pointer md:hidden"
          />
        </div>

        {/* ================= STATS ================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Stat
            icon={<FaShoppingCart />}
            label="Total Orders"
            value={stats.totalOrders}
          />
          <Stat
            icon={<FaRupeeSign />}
            label="Revenue"
            value={`₹${(stats.revenue || 0).toLocaleString()}`}
          />
          <Stat
            icon={<FaBox />}
            label="Products"
            value={stats.products}
          />
          <Stat
            icon={<FaUsers />}
            label="Users"
            value={stats.users}
          />
        </div>

        {/* ================= RECENT ORDERS ================= */}
        <div className="bg-white p-6 shadow-md rounded-xl overflow-x-auto">
          <h3 className="text-xl font-semibold mb-5">Recent Orders</h3>

          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-3 text-left">Order ID</th>
                <th className="py-3 text-left">Customer</th>
                <th className="py-3 text-left">Amount</th>
                <th className="py-3 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order._id} className="border-b">
                    <td className="py-3 text-left">#{order._id}</td>
                    <td className="py-3 text-left">{order.customer}</td>
                    <td className="py-3 text-left">
                      ₹{order.amount}
                    </td>
                    <td
                      className={`py-3 text-left font-semibold ${
                        order.status === "Delivered"
                          ? "text-green-600"
                          : order.status === "Pending"
                          ? "text-yellow-500"
                          : "text-red-500"
                      }`}
                    >
                      {order.status}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-6 text-center text-gray-400">
                    No recent orders
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

/* ================= STAT CARD ================= */
const Stat = ({ icon, label, value }) => (
  <div className="bg-white shadow-md rounded-xl p-6 flex items-center gap-5">
    <div className="text-4xl text-blue-500">{icon}</div>
    <div>
      <p className="text-gray-500 text-sm">{label}</p>
      <h3 className="text-2xl font-semibold">{value}</h3>
    </div>
  </div>
);

export default Admin_Dashboard;