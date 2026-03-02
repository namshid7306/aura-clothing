import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { FiSearch } from "react-icons/fi";

const statusStyles = {
  confirmed: "bg-blue-100 text-blue-600", // Pending
  delivered: "bg-green-100 text-green-600",
  cancelled: "bg-red-100 text-red-600",
};

const statusLabelMap = {
  confirmed: "Pending",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ⭐ review modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [activeItem, setActiveItem] = useState(null);

  // ⭐ order details modal
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("userToken");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch("http://localhost:4001/api/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setOrders(data.orders);
      } catch (err) {
        console.error("Fetch orders failed", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, navigate]);

  if (!token) return null;

  const getExpectedDelivery = (date) => {
    const d = new Date(date);
    d.setDate(d.getDate() + 5);
    return d.toDateString();
  };

  const processedOrders = orders
    // 🔍 SEARCH
    .filter((order) =>
      order.items.some((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    )

    // 🏷 FILTER
    .filter((order) =>
      filterStatus === "all" ? true : order.orderStatus === filterStatus,
    )

    // ↕️ SORT
    .sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

  return (
    <>
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-8 pt-32 pb-24">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-lg font-medium">Order list</span>
        </div>

        {/* SEARCH / SORT / FILTER */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders list"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border rounded-lg pl-10 py-2 text-sm"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">All</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="confirmed">Pending</option>
          </select>
        </div>

        {loading && <p className="text-sm text-gray-500">Loading orders...</p>}

        {!loading && orders.length === 0 && (
          <p className="text-sm text-gray-500">
            You haven’t placed any orders yet.
          </p>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-6">
            {processedOrders.map((order) =>
              order.items.map((item, index) => (
                <div
                  key={`${order._id}-${index}`}
                  onClick={() => {
                    setActiveOrder(order);
                    setShowOrderModal(true);
                  }}
                  className="border rounded-xl p-4 flex justify-between items-center hover:shadow-md transition cursor-pointer"
                >
                  {/* LEFT */}
                  <div className="flex gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-28 object-cover rounded-md"
                    />
                    <div className="text-sm">
                      <p className="font-medium uppercase mb-1">{item.name}</p>
                      <p className="text-gray-500">size: {item.size}</p>
                      <p className="text-gray-500">color: {item.color}</p>
                      <p className="text-gray-500">Qty: {item.quantity}</p>
                      <p className="font-medium mt-1">
                        ₹ {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* RIGHT */}
                  <div className="text-right text-sm">
                    <p className="mb-2">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>

                    <span
                      className={`inline-block text-xs px-3 py-1 rounded-full mb-2 ${
                        statusStyles[order.orderStatus]
                      }`}
                    >
                      {statusLabelMap[order.orderStatus]}
                    </span>

                    <p className="text-gray-500">
                      {new Date(order.createdAt).toDateString()}
                    </p>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveItem(item);
                        setShowReviewModal(true);
                      }}
                      className="text-xs text-yellow-500 mt-1 underline hover:text-yellow-600"
                    >
                      ★ Rate & review
                    </button>
                  </div>
                </div>
              )),
            )}
          </div>
        )}
      </div>

      {/* ORDER DETAILS MODAL */}
      {showOrderModal && activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowOrderModal(false)}
          />

          {/* MODAL */}
          <div className="relative bg-white w-full max-w-2xl rounded-xl shadow-xl overflow-hidden">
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
                  statusStyles[activeOrder.orderStatus] ||
                  "bg-gray-100 text-gray-600"
                }`}
              >
                {statusLabelMap[activeOrder.orderStatus]}
              </span>
            </div>

            {/* CONTENT */}
            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-8">
              {/* ORDER TRACKING */}
              {/* TRACKING STATUS */}
              <div className="border rounded-lg p-5">
                {/* HEADER */}
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium">Tracking Status</p>

                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      statusStyles[activeOrder.orderStatus] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {statusLabelMap[activeOrder.orderStatus]}
                  </span>
                </div>

                {/* TRACK LINE + STEPS */}
                <div className="relative grid grid-cols-3 items-center mt-6">
                  {/* BASE LINE */}
                  <div className="absolute left-0 right-0 top-5 h-0.5 bg-gray-200" />

                  {/* ACTIVE LINE */}
                  <div
                    className={`absolute left-0 top-5 h-0.5 bg-black transition-all ${
                      activeOrder.orderStatus === "confirmed"
                        ? "w-1/3"
                        : activeOrder.orderStatus === "delivered"
                          ? "w-full"
                          : "w-2/3"
                    }`}
                  />

                  {/* STEP 1 */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs">
                      ✓
                    </div>
                    <p className="mt-2 text-[11px] text-gray-600 uppercase">
                      Confirmed
                    </p>
                  </div>

                  {/* STEP 2 */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border ${
                        activeOrder.orderStatus !== "confirmed"
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-400 border-gray-300"
                      }`}
                    >
                      2
                    </div>
                    <p className="mt-2 text-[11px] text-gray-600 uppercase">
                      On the way
                    </p>
                  </div>

                  {/* STEP 3 */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border ${
                        activeOrder.orderStatus === "delivered"
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-400 border-gray-300"
                      }`}
                    >
                      3
                    </div>
                    <p className="mt-2 text-[11px] text-gray-600 uppercase">
                      Arrived
                    </p>
                  </div>
                </div>

                {/* DATE BOXES */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="border rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">Ordered on</p>
                    <p className="text-sm font-medium">
                      {new Date(activeOrder.createdAt).toDateString()}
                    </p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">
                      Expected delivery
                    </p>
                    <p className="text-sm font-medium">
                      {getExpectedDelivery(activeOrder.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* ITEMS */}
              <div className="space-y-4">
                {activeOrder.items.map((item, index) => (
                  <div key={index} className="flex gap-4 border rounded-lg p-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-28 object-cover rounded-md"
                    />

                    <div className="flex-1 text-sm">
                      <p className="font-medium uppercase mb-1">{item.name}</p>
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

              {/* DELIVERY DETAILS */}
              <div className="border-t pt-6 text-sm space-y-2">
                <p className="font-medium">Delivery Details</p>
                <p className="text-gray-600">
                  {activeOrder.deliveryAddress?.street},{" "}
                  {activeOrder.deliveryAddress?.city},{" "}
                  {activeOrder.deliveryAddress?.state},{" "}
                  {activeOrder.deliveryAddress?.zip}
                </p>
                <p className="text-gray-600">
                  Ordered on: {new Date(activeOrder.createdAt).toDateString()}
                </p>
                <p className="text-gray-600">
                  Expected delivery:{" "}
                  <span className="font-medium">
                    {getExpectedDelivery(activeOrder.createdAt)}
                  </span>
                </p>
              </div>

              {/* PAYMENT SUMMARY */}
              <div className="border-t pt-6 text-sm space-y-2">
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
              </div>
            </div>

            {/* FOOTER ACTIONS */}
            <div className="px-6 py-5 border-t flex gap-3">
              {activeOrder.orderStatus === "confirmed" && (
                <button
                  onClick={async () => {
                    try {
                      const token = localStorage.getItem("userToken");

                      const res = await fetch(
                        `http://localhost:4001/api/orders/cancel/${activeOrder._id}`,
                        {
                          method: "PUT",
                          headers: {
                            Authorization: `Bearer ${token}`,
                          },
                        },
                      );

                      const data = await res.json();

                      if (data.success) {
                        setShowOrderModal(false);
                        window.location.reload();
                      } else {
                        alert(data.message);
                      }
                    } catch (err) {
                      console.error("Cancel failed", err);
                    }
                  }}
                  className="flex-1 border py-2 text-sm hover:bg-gray-100 transition"
                >
                  Cancel Order
                </button>
              )}

              {activeOrder.orderStatus === "delivered" && (
                <button className="flex-1 border py-2 text-sm hover:bg-gray-100 transition">
                  Return Order
                </button>
              )}

              <button
                onClick={() => setShowOrderModal(false)}
                className="flex-1 bg-black text-white py-2 text-sm hover:bg-gray-900 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowReviewModal(false)}
          />
          <div className="relative bg-white w-full max-w-md p-6 shadow-xl">
            <h2 className="text-sm font-medium uppercase mb-4">
              Rate & Review
            </h2>

            <p className="text-sm font-medium mb-3 uppercase">
              {activeItem?.name}
            </p>

            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-xl ${
                    star <= rating ? "text-black" : "text-gray-300"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full border p-3 text-sm h-28 mb-4"
              placeholder="Write your review..."
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowReviewModal(false)}
                className="flex-1 border py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!rating || !reviewText.trim()) return;
                  setShowReviewModal(false);
                  setRating(0);
                  setReviewText("");
                }}
                className="flex-1 bg-black text-white py-2 text-sm"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Orders;
