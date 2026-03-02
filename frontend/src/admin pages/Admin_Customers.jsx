import React, { useState , useEffect } from "react";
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
  FaUsers,
  FaUserCheck,
  FaUserClock,
  FaUserSlash,
} from "react-icons/fa";

import { FaBars } from "react-icons/fa";
import { assets } from "../assets/assets";
import AdminSidebar from "../component/AdminSidebar";


const Admin_Customers = () => {
  const [customers, setCustomers] = useState([]);
const [loading, setLoading] = useState(true);
useEffect(() => {
  const fetchCustomers = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/customers`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setCustomers(data.customers);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  fetchCustomers();
}, []);


const totalCustomers = customers.length;

const verifiedCustomers = customers.filter(
  (c) => c.isVerified
).length;

const unverifiedCustomers = customers.filter(
  (c) => !c.isVerified
).length;

const newThisMonth = customers.filter((c) => {
  const created = new Date(c.createdAt);
  const now = new Date();
  return (
    created.getMonth() === now.getMonth() &&
    created.getFullYear() === now.getFullYear()
  );
}).length;


  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md bg-white/20 text-white transition";
  const normalLink =
    "w-full flex flex-col items-center justify-center py-3 rounded-md hover:bg-white/10 text-gray-300 transition";

  return (
    <div className="w-full min-h-screen bg-gray-100 md:pl-[120px]">
    <AdminSidebar/>
      {/* ================= MOBILE SIDEBAR ================= */}
      <div
        className={`fixed top-0 left-0 w-[200px] h-full bg-black text-white p-6 z-50 
        transform transition-transform duration-300 md:hidden
        ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="text-white text-xl mb-6"
        >
          ✕
        </button>

        <nav className="flex flex-col gap-6 text-sm">
          <NavLink to="/a-dash" onClick={() => setMobileMenuOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/a-orders" onClick={() => setMobileMenuOpen(false)}>
            Orders
          </NavLink>
          <NavLink to="/a-products" onClick={() => setMobileMenuOpen(false)}>
            Products
          </NavLink>
          <NavLink to="/a-customers" onClick={() => setMobileMenuOpen(false)}>
            Customers
          </NavLink>
          <NavLink to="/a-category" onClick={() => setMobileMenuOpen(false)}>
            Category
          </NavLink>
          <NavLink to="/a-reports" onClick={() => setMobileMenuOpen(false)}>
            Reports
          </NavLink>
        </nav>
      </div>
      {/* ================= MAIN CONTENT ================= */}
<main className="flex-1 px-6 py-6 overflow-y-auto">

  {/* Header */}
  <div className="flex justify-between items-center mb-6">
    <h2 className="text-3xl font-bold">Customers</h2>
  </div>

  {/* ================= SUMMARY CARDS ================= */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

  {/* Total Customers */}
  <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">
      <FaUsers className="text-xl" />
    </div>
    <div>
      <p className="text-sm text-gray-500">Total Customers</p>
      <h3 className="text-2xl font-bold">{totalCustomers}</h3>
    </div>
  </div>

  {/* Verified */}
  <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 text-green-600">
      <FaUserCheck className="text-xl" />
    </div>
    <div>
      <p className="text-sm text-gray-500">Verified</p>
      <h3 className="text-2xl font-bold text-green-600">
        {verifiedCustomers}
      </h3>
    </div>
  </div>

  {/* New This Month */}
  <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
      <FaUserClock className="text-xl" />
    </div>
    <div>
      <p className="text-sm text-gray-500">New This Month</p>
      <h3 className="text-2xl font-bold text-yellow-600">
        {newThisMonth}
      </h3>
    </div>
  </div>

  {/* Unverified */}
  <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-100 text-red-600">
      <FaUserSlash className="text-xl" />
    </div>
    <div>
      <p className="text-sm text-gray-500">Unverified</p>
      <h3 className="text-2xl font-bold text-red-600">
        {unverifiedCustomers}
      </h3>
    </div>
  </div>

</div>


  {/* ================= CUSTOMERS TABLE ================= */}
  <div className="bg-white rounded-xl shadow overflow-x-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-gray-500">
          <th className="py-4 px-4 text-left">Name</th>
          <th className="py-4 px-4 text-left">Email</th>
          <th className="py-4 px-4 text-center">Orders</th>
          <th className="py-4 px-4 text-center">Status</th>
          <th className="py-4 px-4 text-center">Joined</th>
        </tr>
      </thead>

      <tbody className="text-gray-700">
  {customers.map((customer) => (
    <tr key={customer._id} className="border-b hover:bg-gray-50">
      <td className="py-4 px-4 font-medium">{customer.name}</td>
      <td className="py-4 px-4">{customer.email}</td>
      <td className="py-4 px-4 text-center">{customer.orders}</td>

      <td className="py-4 px-4 text-center">
        <span
          className={`px-3 py-1 rounded-full text-xs ${
            customer.isVerified
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {customer.isVerified ? "Verified" : "Unverified"}
        </span>
      </td>

      <td className="py-4 px-4 text-center">
        {new Date(customer.createdAt).toDateString()}
      </td>
    </tr>
  ))}
</tbody>

    </table>
  </div>

</main>

    </div>
  );
};

export default Admin_Customers;
