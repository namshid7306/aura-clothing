import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminSidebar from "../component/AdminSidebar";
import { FaEye } from "react-icons/fa";

const AdminReports = () => {
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);

  const API = "http://localhost:4001";

  const fetchFeedbacks = async () => {
    try {
      const res = await axios.get(`${API}/api/feedbacks`);
      setFeedbacks(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleResolve = async (id) => {
    try {
      await axios.put(`${API}/api/feedbacks/${id}`);
      fetchFeedbacks();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <div className="flex-1 md:ml-[120px] p-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-xl font-bold mb-4">
            Customer Feedbacks & Reports
          </h3>

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-3 text-left">User</th>
                <th className="py-3 text-left">Product</th>
                <th className="py-3 text-left">Details</th>
                <th className="py-3 text-center">Status</th>
                <th className="py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {feedbacks.map((item) => (
                <tr key={item._id} className="border-b">
                  <td className="py-3">
                    <p className="font-medium">{item.user}</p>
                    <p className="text-xs text-gray-400">{item.email}</p>
                  </td>

                  <td className="py-3">{item.productName}</td>

                  <td className="py-3">
                    ⭐ {item.rating}
                    <p className="text-gray-500 text-xs">{item.message}</p>
                  </td>

                  <td className="py-3 text-center">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        item.status === "resolved"
                          ? "bg-green-100 text-green-600"
                          : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="py-3 text-center">
                    <button
                      onClick={() => setSelectedFeedback(item)}
                      className="text-blue-500 hover:text-blue-700 transition text-lg"
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedFeedback && (
        <>
          {/* BACKDROP */}
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setSelectedFeedback(null)}
          />

          {/* MODAL */}
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
              <h2 className="text-lg font-semibold mb-4">Feedback Details</h2>

              <div className="space-y-2 text-sm">
                <p>
                  <strong>User:</strong> {selectedFeedback.user}
                </p>

                <p>
                  <strong>Product:</strong> {selectedFeedback.productName}
                </p>

                <p>
                  <strong>Rating:</strong> ⭐ {selectedFeedback.rating}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      selectedFeedback.status === "resolved"
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                    }`}
                  >
                    {selectedFeedback.status}
                  </span>
                </p>

                <div>
                  <strong>Message:</strong>
                  <textarea
                    value={selectedFeedback.message}
                    readOnly
                    className="w-full border p-2 mt-1 text-sm"
                  />
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex justify-end gap-2 mt-4">
                {selectedFeedback.status === "pending" && (
                  <button
                    onClick={() => {
                      handleResolve(selectedFeedback._id);
                      setSelectedFeedback(null);
                    }}
                    className="bg-green-500 text-white px-4 py-2 rounded text-sm"
                  >
                    Mark Resolved
                  </button>
                )}

                <button
                  onClick={() => setSelectedFeedback(null)}
                  className="border px-4 py-2 rounded text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminReports;
