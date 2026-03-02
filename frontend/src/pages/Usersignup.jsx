import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Usersignup = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState("");

  /* ================= SIGNUP ================= */
  const handleSignup = async () => {
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const res = await fetch("http://localhost:4001/api/users/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await res.json();

      if (data.success) {
        setUserId(data.userId);
 // backend must return userId
        setShowOtpModal(true);
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Signup failed");
    }
  };

  /* ================= VERIFY OTP ================= */
  const handleVerifyOtp = async () => {
    try {
      const res = await fetch("http://localhost:4001/api/users/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, otp }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Email verified successfully!");
        setShowOtpModal(false);
        navigate("/login");
        
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("OTP verification failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center relative">

      {/* ================= SIGNUP CARD ================= */}
      <div className="bg-white rounded-2xl shadow-xl p-8 w-[400px] z-10">
        <h2 className="text-2xl font-bold text-center mb-6">
          Create Account
        </h2>

        <input
          type="text"
          placeholder="Full Name"
          className="w-full border rounded-lg p-3 mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full border rounded-lg p-3 mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="tel"
          placeholder="Phone Number"
          className="w-full border rounded-lg p-3 mb-4"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border rounded-lg p-3 mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="Confirm Password"
          className="w-full border rounded-lg p-3 mb-5"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button
          onClick={handleSignup}
          className="w-full bg-black text-white py-3 rounded-lg"
        >
          Sign Up
        </button>

        <p className="text-sm text-center mt-4 text-gray-600">
          Already have an account?
          <a href="/login" className="font-semibold"> Login</a>
        </p>
      </div>

      {/* ================= OTP MODAL ================= */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[320px]">
            <h3 className="text-lg font-bold text-center mb-4">
              Verify Email
            </h3>

            <input
              type="text"
              placeholder="Enter OTP"
              className="w-full border rounded-lg p-3 mb-4"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <button
              onClick={handleVerifyOtp}
              className="w-full bg-black text-white py-2 rounded-lg"
            >
              Verify OTP
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Usersignup;
