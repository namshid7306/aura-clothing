import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaPlus, FaTrash } from "react-icons/fa";
import AdminSidebar from "../component/AdminSidebar";

const API = "http://localhost:4001";

const Admin_Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    code: "",
    discount: "",
    type: "percent",
    minOrder: "",
    expiryDate: "",
  });

  /* ================= FETCH ================= */
  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/coupons`);
      setCoupons(res.data.coupons);
    } catch (err) {
      console.log(err);
      alert("Error fetching coupons");
    } finally {
      setLoading(false);
    }
  };

  /* ================= ADD ================= */
  const addCoupon = async () => {
    if (!form.code || !form.discount) {
      alert("Fill all fields");
      return;
    }

    try {
      await axios.post(`${API}/api/coupons/create`, form);

      alert("Coupon added successfully");

      // reset form
      setForm({
        code: "",
        discount: "",
        type: "percent",
        minOrder: "",
        expiryDate: "",
      });

      fetchCoupons();
      setShowModal(false);
    } catch (err) {
      console.log(err);
      alert("Error creating coupon");
    }
  };

  /* ================= DELETE ================= */
  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete coupon?")) return;

    try {
      await axios.delete(`${API}/api/coupons/${id}`);
      fetchCoupons();
    } catch (err) {
      console.log(err);
      alert("Error deleting coupon");
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-100 md:pl-[120px]">
      <AdminSidebar />

      {/* MAIN */}
      <main className="flex-1 px-6 py-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Coupons</h2>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg"
          >
            <FaPlus /> Add Coupon
          </button>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full text-sm text-center">
            <thead className="bg-gray-50">
              <tr className="text-gray-600">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Min Order</th>
                <th className="py-3 px-4">Expiry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-6 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : coupons.length > 0 ? (
                coupons.map((c) => {
                  // ===== FIXED DATE LOGIC =====
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);

                  const expiry = c.expiryDate ? new Date(c.expiryDate) : null;

                  if (expiry) expiry.setHours(0, 0, 0, 0);

                  const isExpired = expiry && expiry < today;

                  return (
                    <tr
                      key={c._id}
                      className={`border-t hover:bg-gray-50 transition ${
                        isExpired ? "opacity-60" : ""
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold">{c.code}</td>

                      <td className="py-3 px-4">
                        {c.type === "percent"
                          ? `${c.discount}%`
                          : `₹${c.discount}`}
                      </td>

                      <td className="py-3 px-4 capitalize">{c.type}</td>

                      <td className="py-3 px-4">{c.minOrder}</td>

                      {/* EXPIRY COLUMN */}
                      <td className="py-3 px-4">
                        {!c.expiryDate ? (
                          <span className="text-gray-400">No expiry</span>
                        ) : (
                          <span>
                            {expiry.toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </td>

                      {/* STATUS COLUMN */}
                      <td className="py-3 px-4">
                        {isExpired ? (
                          <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs">
                            Expired
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs">
                            Active
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <FaTrash
                          className="text-red-500 cursor-pointer mx-auto"
                          onClick={() => deleteCoupon(c._id)}
                        />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="py-6 text-gray-400">
                    No coupons available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowModal(false)}
          />

          <div className="bg-white p-6 rounded-xl w-[350px] z-10">
            <h3 className="text-lg font-bold mb-4">Add Coupon</h3>

            <input
              placeholder="Code"
              value={form.code}
              className="w-full border p-2 mb-3"
              onChange={(e) =>
                setForm({
                  ...form,
                  code: e.target.value.toUpperCase(),
                })
              }
            />

            <input
              placeholder="Discount"
              value={form.discount}
              className="w-full border p-2 mb-3"
              onChange={(e) =>
                setForm({
                  ...form,
                  discount: e.target.value,
                })
              }
            />

            <select
              value={form.type}
              className="w-full border p-2 mb-3"
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value,
                })
              }
            >
              <option value="percent">Percent</option>
              <option value="fixed">Fixed</option>
            </select>

            <input
              placeholder="Min Order"
              value={form.minOrder}
              className="w-full border p-2 mb-3"
              onChange={(e) =>
                setForm({
                  ...form,
                  minOrder: e.target.value,
                })
              }
            />

            <input
              type="date"
              value={form.expiryDate}
              min={new Date().toISOString().split("T")[0]}
              className="w-full border p-2 mb-3"
              onChange={(e) =>
                setForm({
                  ...form,
                  expiryDate: e.target.value,
                })
              }
            />

            <div className="flex gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border py-2"
              >
                Cancel
              </button>

              <button
                onClick={addCoupon}
                className="flex-1 bg-black text-white py-2"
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

export default Admin_Coupons;
