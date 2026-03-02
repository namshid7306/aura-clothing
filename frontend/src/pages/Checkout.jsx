import { useState, useEffect } from "react";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { useCart } from "../context/CartContext";
import { useNavigate, useLocation, Navigate } from "react-router-dom";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems } = useCart();
  const { coupon, applyCoupon, removeCoupon } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  // fetch address
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const API = import.meta.env.VITE_API_URL;

useEffect(() => {
  const fetchAddresses = async () => {
    try {
      const res = await fetch(`${API}/api/users/profile`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      });

      const data = await res.json();

      if (data.addresses) {
        setSavedAddresses(data.addresses);

        // ✅ find default address
        const defaultAddr = data.addresses.find((a) => a.isDefault);

        if (defaultAddr) {
          setSelectedAddressId(defaultAddr._id || defaultAddr.id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch addresses", err);
    }
  };

  fetchAddresses();
}, []);

const handleSelectAddress = (addr) => {
  const id = addr._id || addr.id;
  if (selectedAddressId === id) {
    setSelectedAddressId(null);
    setAddressSaved(false);
    setAddressInfo({
      fullName: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      landmark: "",
      city: "",
      district: "",
      state: "",
      pincode: "",
      country: "India",
      addressType: "Home",
      deliveryInstructions: "",
    });

    return;
  }
  setSelectedAddressId(id);
  setAddressInfo({
    fullName: addr.fullName,
    phone: addr.phone,
    addressLine1: addr.addressLine1,
    addressLine2: addr.addressLine2 || "",
    landmark: addr.landmark || "",
    city: addr.city,
    district: addr.district || "",
    state: addr.state,
    pincode: addr.pincode,
    country: addr.country || "India",
    addressType: addr.addressType || "Home",
    deliveryInstructions: addr.deliveryInstructions || "",
  });

  setAddressSaved(true);
};
  /* ================= BUY NOW OR CART ================= */
  const buyNowData = location.state?.type === "buy-now" ? location.state : null;
  const checkoutItems = buyNowData
    ? [
        {
          ...buyNowData.product,
          quantity: buyNowData.quantity,
          size: buyNowData.size,
          color: buyNowData.color,
          price: buyNowData.product.price,
          image: buyNowData.product.images[0],
        },
      ]
    : cartItems;

  //  Prevent direct checkout with empty cart
  if (!buyNowData && cartItems.length === 0) {
    return <Navigate to="/" />;
  }

  /* ================= TOTALS (ONLY ONCE) ================= */
  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const shipping = checkoutItems.length > 0 ? 102 : 0;
  const total = subtotal + shipping;

  const discount = coupon?.discount || 0;
  const finalTotal = total - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode) {
      setCouponMessage("Enter coupon code");
      return;
    }

  const res = await applyCoupon(couponCode, subtotal);

  if (res.success) {
    setCouponMessage("Coupon applied successfully");
  } else {
    setCouponMessage(res.message); // invalid coupon
  }
  };

  /* ================= STATES ================= */
  const [processing, setProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");

  const [contactSaved, setContactSaved] = useState(false);
  const [addressSaved, setAddressSaved] = useState(false);

  const [contactInfo, setContactInfo] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [addressInfo, setAddressInfo] = useState({
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
  country: "India",
  addressType: "Home",
  deliveryInstructions: "",
});
  /* ================= RESTORE SAVED DATA ================= */
  useEffect(() => {
    const savedContact = localStorage.getItem("checkout_contact");
    const savedAddress = localStorage.getItem("checkout_address");

    if (savedContact) {
      setContactInfo(JSON.parse(savedContact));
      setContactSaved(true);
    }

    if (savedAddress) {
      setAddressInfo(JSON.parse(savedAddress));
      setAddressSaved(true);
    }
  }, []);

  /* ================= PAY ================= */
  const handlePay = async () => {
    if (!paymentMethod) {
      alert("Please select a payment method");
      return;
    }

    setProcessing(true);
    setShowPaymentModal(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const orderRes = await fetch("http://localhost:4001/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("useToken")}`,
        },
        body: JSON.stringify({
          items: checkoutItems,
          contactInfo,
          deliveryAddress: addressInfo,
          paymentMethod,
          subtotal,
          shipping,
         discount: discount,
couponCode: coupon?.code || null,
totalAmount: finalTotal,

        }),
      });

      const orderData = await orderRes.json();

      if (!orderData.success) {
        throw new Error(orderData.message);
      }
      removeCoupon();
      localStorage.setItem("checkout_contact", JSON.stringify(contactInfo));
      localStorage.setItem("checkout_address", JSON.stringify(addressInfo));

      navigate("/order-success", {
        state: { orderId: orderData.orderId },
      });
    } catch (error) {
      console.error(error);
      setPaymentFailed(true);
    } finally {
      setProcessing(false);
      setShowPaymentModal(false);
    }
  };

  return (
    <>
      <Navbar />

      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-10 w-full max-w-sm text-center">
            <div className="animate-spin h-10 w-10 border-4 border-black border-t-transparent rounded-full mx-auto mb-6" />
            <p className="text-sm font-medium">Processing Payment...</p>
            <p className="text-xs text-gray-500 mt-2">
              Please do not refresh or go back
            </p>
          </div>
        </div>
      )}

      {paymentFailed && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-8 w-full max-w-sm text-center">
            <p className="text-lg font-medium text-red-600 mb-2">
              Payment Failed
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Something went wrong. Please try again.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setPaymentFailed(false);
                  handlePay();
                }}
                className="flex-1 border border-black py-2 text-sm hover:bg-black hover:text-white transition"
              >
                Retry
              </button>

              <button
                onClick={() => setPaymentFailed(false)}
                className="flex-1 border py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-8 pt-32 pb-24 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* LEFT — CHECKOUT FORM */}
        <div className="lg:col-span-2 border rounded-xl p-8">
          <h1 className="text-xl font-medium mb-8">CHECKOUT</h1>

          {/* ================= SAVED ADDRESSES ================= */}
{savedAddresses.length > 0 && (
  <div className="mb-10">
    <p className="text-xs font-medium text-gray-500 mb-4">
      SAVED ADDRESSES
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {savedAddresses.map((addr) => {
        const id = addr._id || addr.id;

        return (
          <div
            key={id}
            onClick={() => handleSelectAddress(addr)}
            className={`p-4 border-2 rounded-lg relative cursor-pointer transition
              ${
                selectedAddressId === id
                  ? "border-black bg-gray-50"
                  : "border-gray-300 hover:bg-gray-100"
              }
            `}
          >
            {/* DEFAULT TAG */}
            {addr.isDefault && (
              <span className="absolute top-2 right-2 text-green-600 flex items-center gap-1 text-xs font-bold">
                ✔ Default
              </span>
            )}

            {/* NAME */}
            <p className="text-sm font-medium">{addr.fullName}</p>

            {/* PHONE */}
            <p className="text-xs text-gray-600">{addr.phone}</p>

            {/* ADDRESS */}
            <p className="text-xs text-gray-600">
              {addr.addressLine1}
            </p>

            {addr.addressLine2 && (
              <p className="text-xs text-gray-600">
                {addr.addressLine2}
              </p>
            )}

            <p className="text-xs text-gray-600">
              {addr.city}, {addr.state} - {addr.pincode}
            </p>

            {/* ADDRESS TYPE */}
            <p className="text-[10px] text-gray-400 mt-2 uppercase">
              {addr.addressType}
            </p>
          </div>
        );
      })}
    </div>
  </div>
)}

          {/* ================= CONTACT INFO ================= */}
          <div className="mb-10">
            <p className="text-xs font-medium text-gray-500 mb-4">
              CONTACT INFO
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="email"
                placeholder="Email@gmail.com"
                value={contactInfo.email}
                disabled={contactSaved}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, email: e.target.value })
                }
                className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
              />

              <input
                type="text"
                placeholder="First Name"
                value={contactInfo.firstName}
                disabled={contactSaved}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, firstName: e.target.value })
                }
                className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
              />

              <input
                type="text"
                placeholder="Last Name"
                value={contactInfo.lastName}
                disabled={contactSaved}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, lastName: e.target.value })
                }
                className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
              />

              <input
                type="tel"
                placeholder="+91 number"
                value={contactInfo.phone}
                disabled={contactSaved}
                onChange={(e) =>
                  setContactInfo({ ...contactInfo, phone: e.target.value })
                }
                className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
              />
            </div>

            {!contactSaved && (
              <button
                onClick={() => {
                  const { email, firstName, lastName, phone } = contactInfo;

                  if (!email || !firstName || !lastName || !phone) {
                    alert("Please fill all contact information fields");
                    return;
                  }

                  setContactSaved(true);
                }}
                className="mt-6 border rounded-lg border-black px-6 py-2 text-sm hover:bg-black hover:text-white transition"
              >
                Save
              </button>
            )}

            {/* CONTACT INFO SAVED STATE */}
            {contactSaved && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-green-600">
                  ✔ Contact information saved
                </p>

                <button
                  type="button"
                  onClick={() => setContactSaved(false)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full 
             border border-blue-200 bg-blue-50 
             text-xs font-semibold text-blue-700 
             shadow-sm 
             hover:bg-blue-100 hover:border-blue-300 
             transition-all active:scale-95"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="w-3.5 h-3.5"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit Contact
                </button>
              </div>
            )}
          </div>

          

          {/* ================= DELIVERY DETAILS ================= */}
          <div
            className={`mb-10 ${!contactSaved && "opacity-40 pointer-events-none"}`}
          >
            <p className="text-xs font-medium text-gray-500 mb-4">
              DELIVERY DETAILS
            </p>

            <div className="grid grid-cols-1 gap-4">

  {/* Full Name + Phone */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <input
      type="text"
      placeholder="Full Name"
      value={addressInfo.fullName}
      disabled={!contactSaved || addressSaved}
      onChange={(e) =>
        setAddressInfo({ ...addressInfo, fullName: e.target.value })
      }
      className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
    />

    <input
      type="tel"
      placeholder="Phone Number"
      value={addressInfo.phone}
      disabled={!contactSaved || addressSaved}
      onChange={(e) =>
        setAddressInfo({ ...addressInfo, phone: e.target.value })
      }
      className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
    />
  </div>

  {/* Address Line 1 */}
  <input
    type="text"
    placeholder="Address Line 1"
    value={addressInfo.addressLine1}
    disabled={!contactSaved || addressSaved}
    onChange={(e) =>
      setAddressInfo({ ...addressInfo, addressLine1: e.target.value })
    }
    className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
  />

  {/* Address Line 2 */}
  <input
    type="text"
    placeholder="Address Line 2 (Optional)"
    value={addressInfo.addressLine2}
    disabled={!contactSaved || addressSaved}
    onChange={(e) =>
      setAddressInfo({ ...addressInfo, addressLine2: e.target.value })
    }
    className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
  />

  {/* Landmark */}
  <input
    type="text"
    placeholder="Landmark"
    value={addressInfo.landmark}
    disabled={!contactSaved || addressSaved}
    onChange={(e) =>
      setAddressInfo({ ...addressInfo, landmark: e.target.value })
    }
    className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
  />

  {/* City + District */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <input
      type="text"
      placeholder="City"
      value={addressInfo.city}
      disabled={!contactSaved || addressSaved}
      onChange={(e) =>
        setAddressInfo({ ...addressInfo, city: e.target.value })
      }
      className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
    />

    <input
      type="text"
      placeholder="District"
      value={addressInfo.district}
      disabled={!contactSaved || addressSaved}
      onChange={(e) =>
        setAddressInfo({ ...addressInfo, district: e.target.value })
      }
      className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
    />
  </div>

  {/* State + Pincode */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <input
      type="text"
      placeholder="State"
      value={addressInfo.state}
      disabled={!contactSaved || addressSaved}
      onChange={(e) =>
        setAddressInfo({ ...addressInfo, state: e.target.value })
      }
      className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
    />

    <input
      type="text"
      placeholder="Pincode"
      value={addressInfo.pincode}
      disabled={!contactSaved || addressSaved}
      onChange={(e) =>
        setAddressInfo({ ...addressInfo, pincode: e.target.value })
      }
      className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
    />
  </div>

  {/* Address Type */}
  <select
    value={addressInfo.addressType}
    disabled={!contactSaved || addressSaved}
    onChange={(e) =>
      setAddressInfo({ ...addressInfo, addressType: e.target.value })
    }
    className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
  >
    <option value="Home">Home</option>
    <option value="Office">Office</option>
    <option value="Other">Other</option>
  </select>

  {/* Delivery Instructions */}
  <textarea
    placeholder="Delivery Instructions (optional)"
    value={addressInfo.deliveryInstructions}
    disabled={!contactSaved || addressSaved}
    onChange={(e) =>
      setAddressInfo({
        ...addressInfo,
        deliveryInstructions: e.target.value,
      })
    }
    className="border rounded-md px-4 py-3 text-sm disabled:bg-gray-100"
  />

</div>


            {!addressSaved && contactSaved && (
              <button
                onClick={() => {
                  const {
  fullName,
  phone,
  addressLine1,
  city,
  state,
  pincode,
} = addressInfo;

                  if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
                    alert("Please fill all delivery address fields");
                    return;
                  }

                  setAddressSaved(true);
                }}
                className="mt-6 border rounded-lg border-black px-6 py-2 text-sm hover:bg-black hover:text-white transition"
              >
                Save
              </button>
            )}

            {/* DELIVERY ADDRESS SAVED STATE */}
            {addressSaved && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-green-600">
                  ✔ Delivery address saved
                </p>

                <button
                  type="button"
                  onClick={() => setAddressSaved(false)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full 
             border border-blue-200 bg-blue-50 
             text-xs font-semibold text-blue-700 
             shadow-sm 
             hover:bg-blue-100 hover:border-blue-300 
             transition-all active:scale-95"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="w-3.5 h-3.5"
                  >
                    {/* map / location pin */}
                    <path d="M12 21s-6-5.686-6-10a6 6 0 0 1 12 0c0 4.314-6 10-6 10z" />
                    <circle cx="12" cy="11" r="2.5" />
                  </svg>
                  Edit Address
                </button>
              </div>
            )}
          </div>

          {/* ================= PAYMENT ================= */}
          <div
            className={`${!addressSaved && "opacity-40 pointer-events-none"}`}
          >
            <p className="text-xs font-medium text-gray-500 mb-2">PAYMENT</p>

            {!paymentMethod && addressSaved && (
              <p className="text-xs text-gray-400 mb-4">
                Please select a payment method
              </p>
            )}

            <div className="grid grid-cols-1 gap-4">
              {/* Razorpay */}
              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                className={`border rounded-md px-4 py-4 flex items-center justify-between text-sm transition ${
                  paymentMethod === "razorpay"
                    ? "border-black bg-gray-50"
                    : "hover:border-black"
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src="https://razorpay.com/assets/razorpay-logo.svg"
                    alt="Razorpay"
                    className="h-5"
                  />
                  <span>Credit / Debit Card, UPI, Netbanking</span>
                </div>

                {paymentMethod === "razorpay" && (
                  <span className="text-xs font-medium">Selected</span>
                )}
              </button>

              {/* Wallet */}
              <button
                type="button"
                onClick={() => setPaymentMethod("wallet")}
                className={`border rounded-md px-4 py-4 flex items-center justify-between text-sm transition ${
                  paymentMethod === "wallet"
                    ? "border-black bg-gray-50"
                    : "hover:border-black"
                }`}
              >
                <span>Wallet</span>

                {paymentMethod === "wallet" && (
                  <span className="text-xs font-medium">Selected</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT — ORDER SUMMARY */}
        <div className="border rounded-xl p-6 h-fit">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-medium">YOUR ORDER</h2>
            <span className="text-sm text-gray-500">
              ({checkoutItems.length})
            </span>
          </div>
                
          <div className="space-y-6">
            {checkoutItems.map((item, index) => (
              <div key={index} className="flex gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-28 object-cover rounded-md"
                />

                <div className="flex-1 text-sm">
                  <p className="font-medium uppercase mb-1">{item.name}</p>
                  <p className="text-gray-500 text-xs">Color: {item.color}</p>
                  <p className="text-gray-500 text-xs">Size: {item.size}</p>
                  <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                </div>
                <div className="text-sm font-medium">
                  ₹ {(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

            {coupon && (
  <div className="flex justify-between text-green-600">
    <span>Discount</span>
    <span>-₹ {discount.toFixed(2)}</span>
  </div>
)}

            {/* ================= COUPON SECTION ================= */}

{!coupon ? (
  <div className="mb-4">
    <p className="text-xs text-gray-500 mb-2">Apply Coupon</p>

    <div className="flex gap-2">
      <input
        type="text"
        value={couponCode}
        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
        placeholder="Enter coupon code"
        className="flex-1 border rounded-md px-3 py-2 text-sm"
      />

      <button
        onClick={handleApplyCoupon}
        className="border px-4 py-2 text-sm hover:bg-black hover:text-white"
      >
        Apply
      </button>
    </div>

    {/* MESSAGE */}
    {couponMessage && (
      <p
        className={`text-xs mt-2 ${
  couponMessage.includes("success")
    ? "text-green-600"
    : "text-red-500"
}`}
      >
        {couponMessage}
      </p>
    )}
  </div>
) : (
  <div className="mb-4 flex justify-between items-center text-green-600 text-sm">
    <span>Coupon "{coupon.code}" applied</span>
    <button
      onClick={removeCoupon}
      className="text-xs underline"
    >
      Remove
    </button>
  </div>
)}


          <div className="border-t mt-6 pt-4 text-sm space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>₹ {shipping.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t mt-4 pt-4 flex justify-between text-sm font-medium">
            <span>Total</span>
            <span>₹ {finalTotal.toFixed(2)}</span>
          </div>

          <button
            onClick={handlePay}
            disabled={
              processing ||
              !addressSaved ||
              checkoutItems.length === 0 ||
              !paymentMethod
            }
            className="w-full mt-6 border rounded-md border-black py-3 text-sm hover:bg-black hover:text-white transition disabled:opacity-50"
          >
            {processing ? "Processing..." : "Pay"}
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Checkout;
