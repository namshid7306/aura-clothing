import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

const Userlogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // ================= NORMAL LOGIN =================
  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:4001/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      await handlePostLogin(data.token, data.user);

      alert("Login successful");
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Login failed");
    }
  };

  // ================= GOOGLE LOGIN =================
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const res = await fetch("http://localhost:4001/api/users/google-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: user.displayName,
          email: user.email,
          photo: user.photoURL,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Google login failed");
        return;
      }

      await handlePostLogin(data.token, data.user);

      alert("Google login successful");
      navigate("/");
    } catch (error) {
  console.error("Google login error:", error);

  if (error.code === "auth/popup-closed-by-user") {
    alert("Popup closed. Try again.");
  } else if (error.code === "auth/cancelled-popup-request") {
    alert("Please wait, popup already open.");
  } else {
    alert(error.message);
  }
}
  };

  // ================= COMMON LOGIN LOGIC =================
  const handlePostLogin = async (token, user) => {
  // Save token
  localStorage.setItem("userToken", token);

  // ✅ Save user
  localStorage.setItem("user", JSON.stringify(user));

  // Merge cart
  const localCart = JSON.parse(localStorage.getItem("cart")) || [];

  if (localCart.length > 0) {
    for (const item of localCart) {
      await fetch("http://localhost:4001/api/cart/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: item.id,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        }),
      });
    }

    localStorage.removeItem("cart");
  }
};

  return (
    <div className="relative min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-[380px]">
        <h2 className="text-2xl font-bold text-center mb-6">Welcome Back</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full border rounded-lg p-3 mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="relative mb-5">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full border rounded-lg p-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        <p className="text-sm text-center mb-2">
          <Link to="/forgot-password" className="text-blue-500">
            Forgot Password?
          </Link>
        </p>

        {/* NORMAL LOGIN BUTTON */}
        <button
          onClick={handleLogin}
          className="w-full bg-black text-white py-3 rounded-lg"
        >
          Login
        </button>

        {/* GOOGLE LOGIN BUTTON */}
        <button
          onClick={handleGoogleLogin}
          className="w-full mt-3 border py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100"
        >
          <img
            src="https://developers.google.com/identity/images/g-logo.png"
            alt="google"
            className="w-5 h-5"
          />
          Continue with Google
        </button>

        <p className="text-sm text-center mt-4 text-gray-600">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-blue-600 font-medium hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Userlogin;