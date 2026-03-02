import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminSidebar from "../component/AdminSidebar";

const Admin_Sales = () => {
  const [report, setReport] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const token = localStorage.getItem("adminToken");
  const [filterApplied, setFilterApplied] = useState(false);

  const API = "http://localhost:4001";

const fetchSales = async () => {
  try {
    let params = {};

    // 🔥 If filter is applied → remove it
    if (filterApplied) {
      setFrom("");
      setTo("");
      setFilterApplied(false);
    } else {
      // 🔥 Apply filter only if dates exist
      if (from && to) {
        params = { from, to };
        setFilterApplied(true);
      }
    }

    const res = await axios.get(`${API}/api/admin/sales-report`, {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setReport(res.data);
  } catch (error) {
    console.error("Sales fetch error:", error);
    alert("Failed to load sales report");
  }
};

  useEffect(() => {
    fetchSales();
  }, []);

  return (

    <div className="ml-[120px] min-h-screen bg-gray-50 p-6">
        <AdminSidebar/>
      <h1 className="text-2xl font-semibold mb-6">Sales Report</h1>

{/* 🔹 Summary Cards */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

  {/* Total Revenue */}
  <div className="bg-white p-5 rounded-xl shadow flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 text-green-600 text-xl">
      ₹
    </div>
    <div>
      <p className="text-gray-500 text-sm">Total Revenue</p>
      <h2 className="text-2xl font-bold text-green-600">
        ₹{(report?.totalRevenue || 0).toLocaleString()}
      </h2>
    </div>
  </div>

  {/* Total Orders */}
  <div className="bg-white p-5 rounded-xl shadow flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xl">
      📦
    </div>
    <div>
      <p className="text-gray-500 text-sm">Total Orders</p>
      <h2 className="text-2xl font-bold">
        {report?.totalOrders || 0}
      </h2>
    </div>
  </div>

  {/* Avg Order Value */}
  <div className="bg-white p-5 rounded-xl shadow flex items-center gap-4">
    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-purple-100 text-purple-600 text-xl">
      ₹
    </div>
    <div>
      <p className="text-gray-500 text-sm">Avg Order Value</p>
      <h2 className="text-2xl font-bold text-purple-600">
        ₹{(report?.avgOrderValue || 0).toLocaleString()}
      </h2>
    </div>
  </div>

</div>

      {/* 🔹 Date Filter */}
      <div className="flex gap-4 mb-6">
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="border rounded px-3 py-2"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="border rounded px-3 py-2"
        />
        <button
  onClick={fetchSales}
  className={`px-4 py-2 rounded text-white ${
    filterApplied ? "bg-red-500" : "bg-black"
  }`}
>
  {filterApplied ? "Remove Filter" : "Apply Filter"}
</button>
      </div>

      {/* 🔹 Detailed Sales Table */}
      <div className="bg-white p-5 rounded-lg shadow">
        <h2 className="font-semibold mb-4">Detailed Sales</h2>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="pb-2">Date</th>
              <th className="pb-2">Orders</th>
              <th className="pb-2">Total Sales</th>
            </tr>
          </thead>
          <tbody>
            {report?.dailySales?.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="py-2">{item.date}</td>
                <td>{item.orders}</td>
                <td className="text-green-600">
                  ₹{(item.total || 0).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {report?.dailySales?.length === 0 && (
          <p className="text-gray-400 mt-4">No sales found</p>
        )}
      </div>
    </div>
  );
};

export default Admin_Sales;