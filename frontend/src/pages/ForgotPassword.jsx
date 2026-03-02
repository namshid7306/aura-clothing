import { useState, useEffect } from "react";
import { FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle } from "react-icons/fa";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [otpStatus, setOtpStatus] = useState(""); // success | error | ""
  const [loadingOtp, setLoadingOtp] = useState(false);

  // 📩 Send OTP
  const handleSendOtp = async () => {
    setError("");
    try {
      const res = await fetch(
        "http://localhost:4001/api/users/forgot-password-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      alert("OTP sent to your email");
      setStep(2);
    } catch (err) {
      setError("Error sending OTP");
    }
  };

  // 🔐 Auto verify OTP when 6 digits entered
  useEffect(() => {
    if (otp.length === 6) {
      verifyOtp();
    } else {
      setOtpStatus("");
      setError("");
    }
  }, [otp]);

  const verifyOtp = async () => {
    setLoadingOtp(true);
    setError("");

    try {
      const res = await fetch(
        "http://localhost:4001/api/users/verify-reset-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setOtpStatus("error");
        setError(data.message);
        return;
      }

      setOtpStatus("success");
    } catch (err) {
      setOtpStatus("error");
      setError("Error verifying OTP");
    } finally {
      setLoadingOtp(false);
    }
  };

  // 🔐 Reset Password
  const handleResetPassword = async () => {
    setError("");

    // ❌ block if OTP not verified
    if (otpStatus !== "success") {
      setError("Please enter a valid OTP");
      return;
    }

    // ❌ password mismatch
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // ❌ short password
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:4001/api/users/reset-password-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, newPassword }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      alert("Password reset successful");
      window.location.href = "/login";
    } catch (err) {
      setError("Something went wrong");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 shadow rounded-lg w-[350px]">
        <h2 className="text-xl mb-4 text-center font-semibold">
          Forgot Password
        </h2>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full border p-3 mb-4 rounded"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && (
              <p className="text-red-500 text-sm mb-2 text-center">
                {error}
              </p>
            )}

            <button
              onClick={handleSendOtp}
              className="w-full bg-black text-white py-2 rounded"
            >
              Send OTP
            </button>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            {/* OTP INPUT */}
            <div className="relative mb-2">
              <input
                type="text"
                placeholder="Enter OTP"
                maxLength={6}
                className={`w-full border p-3 rounded ${
                  otpStatus === "error"
                    ? "border-red-500"
                    : otpStatus === "success"
                    ? "border-green-500"
                    : ""
                }`}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />

              <span className="absolute right-3 top-3">
                {loadingOtp && <span>⏳</span>}
                {otpStatus === "success" && (
                  <FaCheckCircle className="text-green-500" />
                )}
                {otpStatus === "error" && (
                  <FaTimesCircle className="text-red-500" />
                )}
              </span>
            </div>

            {/* ERROR */}
            {error && (
              <p className="text-red-500 text-sm mb-2 text-center">
                {error}
              </p>
            )}

            {/* PASSWORD */}
            <div className="relative mb-3">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="New Password"
                className="w-full border p-3 rounded"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <span
                className="absolute right-3 top-3 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="relative mb-4">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Confirm Password"
                className="w-full border p-3 rounded"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <span
                className="absolute right-3 top-3 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button
              onClick={handleResetPassword}
              className="w-full bg-black text-white py-2 rounded"
            >
              Reset Password
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
