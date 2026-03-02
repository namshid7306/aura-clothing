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
  FaShoppingCart,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaBars,
} from "react-icons/fa";
import { assets } from "../assets/assets";
import { FiEye } from "react-icons/fi";
import AdminSidebar from "../component/AdminSidebar";

const Admin_Orders = () => {
  const statusLabelMap = {
    confirmed: "Pending",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);

  const activeLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md bg-white/20 text-white transition";
  const normalLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-white/10 text-gray-300 transition";

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("http://localhost:4001/api/orders/admin/all", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        });

        const data = await res.json();
        if (data.success) {
          setOrders(data.orders);
        }
      } catch (err) {
        console.error("Failed to fetch admin orders", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // ================= STATS =================
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "confirmed",
  ).length;
  const deliveredOrders = orders.filter(
    (o) => o.orderStatus === "delivered",
  ).length;
  const cancelledOrders = orders.filter(
    (o) => o.orderStatus === "cancelled",
  ).length;

  // ================= FILTERED ORDERS =================
  const filteredOrders = orders
    .filter((order) =>
      statusFilter === "all" ? true : order.orderStatus === statusFilter,
    )
    .filter((order) => {
      const customer = `${order.contactInfo?.firstName || ""} ${
        order.contactInfo?.lastName || ""
      }`.toLowerCase();
      return (
        order._id.toLowerCase().includes(search.toLowerCase()) ||
        customer.includes(search.toLowerCase())
      );
    });

  return (
    <div className="w-full min-h-screen bg-gray-100 md:pl-[120px]">
      <AdminSidebar/>
      {/* ================= MAIN ================= */}
      <main className="flex-1 px-6 py-6 overflow-y-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Orders</h2>
          <FaBars
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden text-2xl cursor-pointer"
          />
        </div>

        {/* ================= SUMMARY ================= */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <FaShoppingCart className="text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <h3 className="text-2xl font-bold">{totalOrders}</h3>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
              <FaClock className="text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <h3 className="text-2xl font-bold text-yellow-600">
                {pendingOrders}
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 text-green-600">
              <FaCheckCircle className="text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Delivered</p>
              <h3 className="text-2xl font-bold text-green-600">
                {deliveredOrders}
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-100 text-red-600">
              <FaTimesCircle className="text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Cancelled</p>
              <h3 className="text-2xl font-bold text-red-600">
                {cancelledOrders}
              </h3>
            </div>
          </div>
        </div>

        {/* ================= FILTERS ================= */}
        <div className="bg-white p-4 rounded-xl shadow mb-6 flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search by Order ID or Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border rounded-lg px-4 py-2 focus:ring-1 focus:ring-black outline-none"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="all">All Status</option>
            <option value="confirmed">Pending</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* ================= TABLE ================= */}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-4 px-4 text-left">Order ID</th>
                <th className="py-4 px-4 text-left">Customer</th>
                <th className="py-4 px-4 text-center">Date</th>
                <th className="py-4 px-4 text-center">Amount</th>
                <th className="py-4 px-4 text-center">Status</th>
                <th className="py-4 px-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              )}

              {!loading && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-gray-500">
                    No orders found
                  </td>
                </tr>
              )}

              {filteredOrders.map((order) => (
                <tr key={order._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    #{order._id.slice(-6).toUpperCase()}
                  </td>
                  <td className="px-4 py-3">
                    {order.contactInfo?.firstName} {order.contactInfo?.lastName}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {new Date(order.createdAt).toDateString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    ₹{order.totalAmount}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-3 py-1 text-xs rounded-full ${
                        order.orderStatus === "delivered"
                          ? "bg-green-100 text-green-700"
                          : order.orderStatus === "cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {statusLabelMap[order.orderStatus] || order.orderStatus}
                    </span>
                  </td>
                  <td
                    onClick={() => {
                      setActiveOrder(order);
                      setShowOrderModal(true);
                    }}
                    className="px-4 py-3 text-center cursor-pointer"
                  >
                    <FiEye className="inline-block text-lg text-blue-600 hover:text-blue-800 transition" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {showOrderModal && activeOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            {/* BACKDROP */}
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowOrderModal(false)}
            />

            {/* MODAL */}
            <div className="relative bg-white w-full max-w-3xl rounded-xl shadow-xl overflow-hidden">
              {/* HEADER */}
              <div className="px-6 py-5 border-b flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-500">Order</p>
                  <p className="text-sm font-medium">
                    #{activeOrder._id.slice(-8).toUpperCase()}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    activeOrder.orderStatus === "delivered"
                      ? "bg-green-100 text-green-700"
                      : activeOrder.orderStatus === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {activeOrder.orderStatus}
                </span>
              </div>

              {/* CONTENT */}
              <div className="p-6 max-h-[70vh] overflow-y-auto space-y-8">
                {/* PRODUCTS */}
                <div className="space-y-4">
                  <p className="text-sm font-medium">Products</p>

                  {activeOrder.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 border rounded-lg p-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-28 object-cover rounded-md"
                      />

                      <div className="flex-1 text-sm">
                        <p className="font-medium uppercase mb-1">
                          {item.name}
                        </p>
                        <p className="text-gray-500">
                          Size: {item.size} · Color: {item.color}
                        </p>
                        <p className="text-gray-500">Qty: {item.quantity}</p>
                      </div>

                      <p className="text-sm font-medium">
                        ₹ {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* CUSTOMER */}
                <div className="border-t pt-6 text-sm space-y-2">
                  <p className="font-medium">Customer</p>
                  <p className="text-gray-600">
                    {activeOrder.contactInfo?.firstName}{" "}
                    {activeOrder.contactInfo?.lastName}
                  </p>
                  <p className="text-gray-600">
                    {activeOrder.contactInfo?.email}
                  </p>
                  <p className="text-gray-600">
                    {activeOrder.contactInfo?.phone}
                  </p>
                </div>

                {/* DELIVERY */}
                <div className="border-t pt-6 text-sm space-y-2">
                  <p className="font-medium">Delivery Address</p>
                  <p className="text-gray-600">
                    {activeOrder.deliveryAddress?.street},{" "}
                    {activeOrder.deliveryAddress?.city},{" "}
                    {activeOrder.deliveryAddress?.state},{" "}
                    {activeOrder.deliveryAddress?.zip}
                  </p>
                </div>

                {/* PAYMENT */}
                <div className="border-t pt-6 text-sm space-y-2">
                  <p className="font-medium">Payment Summary</p>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span>₹ {activeOrder.subtotal}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span>₹ {activeOrder.shipping}</span>
                  </div>

                  <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span>₹ {activeOrder.totalAmount}</span>
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    Payment Method: {activeOrder.paymentMethod}
                  </p>
                </div>
              </div>

              {/* FOOTER */}
              <div className="px-6 py-5 border-t flex justify-end">
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="px-6 py-2 bg-black text-white text-sm rounded-md hover:bg-gray-900 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin_Orders;
