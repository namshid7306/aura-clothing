import React, { useState } from "react";
import { assets } from "../assets/assets";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Admin_Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:4001/api/admin/a-login",
        { email, password }
      );

      if (response.data.success) {
        // ✅ STORE TOKEN WITH CORRECT KEY
        localStorage.setItem("adminToken", response.data.token);

        // ✅ FORCE FULL RELOAD SO PROTECTED PAGES REMOUNT
        navigate("/a-dash", { replace: true });
        window.location.reload();
      } else {
        alert(response.data.message);
      }
    } catch (error) {
      alert("Login failed");
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col md:flex-row bg-white">
      <div className="hidden md:block w-[50%] h-screen">
        <img src={assets.login_image} className="h-full w-full object-cover" />
      </div>

      <div className="w-full md:w-[50%] flex justify-center items-center min-h-screen px-6">
        <div className="w-[90%] sm:w-[70%] bg-white shadow-2xl rounded-xl p-8">
          <h2 className="text-2xl font-semibold mb-8 text-center">
            ADMIN SIGN-IN
          </h2>

          <input
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Enter your e-mail"
            className="w-full mb-5 border-b outline-none py-2"
          />

          <input
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            className="w-full mb-7 border-b outline-none py-2"
          />

          <button
            onClick={handleSubmit}
            className="w-full bg-black text-white py-2 rounded-2xl"
          >
            Log In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Admin_Login;
