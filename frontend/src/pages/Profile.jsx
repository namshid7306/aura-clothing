import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { Link } from "react-router-dom";
import {
  FiEdit,
  FiLogOut,
  FiCreditCard,
  FiPackage,
  FiLock,
  FiRepeat,
  FiCheckCircle,
  FiPlus,
  FiSave,
  FiX,
  FiTrash2,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    phone: "",
    profilePic: null,
  });
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    addressType: "Home",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    district: "",
    state: "",
    pincode: "",
    country: "India",
    deliveryInstructions: "",
  });
  const [addressList, setAddressList] = useState([]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const handleEditAddress = (addr) => {
    const { _id, id, isDefault, ...rest } = addr; // remove unwanted fields
    setNewAddress(rest);
    setEditingAddressId(_id || id);
  };

  const handleDeleteAddress = async (id) => {
    const confirmDelete = window.confirm("Delete this address?");
    if (!confirmDelete) return;

    let updatedAddresses = addressList.filter(
      (addr) => (addr._id || addr.id) !== id,
    );

    // Ensure one default
    if (
      updatedAddresses.length > 0 &&
      !updatedAddresses.some((a) => a.isDefault)
    ) {
      updatedAddresses[0].isDefault = true;
    }

    // 🔥 REMOVE _id BEFORE SENDING
    updatedAddresses = updatedAddresses.map((addr) => {
      const newAddr = { ...addr };
      delete newAddr._id;
      return newAddr;
    });
    try {
      const res = await axios.put(
        `${API}/api/users/profile`,
        { addresses: updatedAddresses },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setAddressList(res.data.addresses);
    } catch (err) {
      console.error(err);
      alert("Failed to delete address");
    }
  };

  const handlePasswordChangeInput = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async () => {
    try {
      const { currentPassword, newPassword, confirmPassword } = passwordData;

      // 1️⃣ Validate empty
      if (!currentPassword || !newPassword || !confirmPassword) {
        return alert("All fields are required");
      }

      // 2️⃣ Confirm password match
      if (newPassword !== confirmPassword) {
        return alert("New passwords do not match");
      }

      // 3️⃣ Send request
      const res = await axios.put(
        `${API}/api/users/change-password`,
        { currentPassword, newPassword },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      // ✅ CLOSE MODAL
      setShowPasswordModal(false);

      // ✅ CLEAR INPUT FIELDS
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to change password");
    }
  };

  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("userToken");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setEditData({ name: res.data.name, phone: res.data.phone || "" });
      setAddressList(res.data.addresses || []);
      setLoading(false);
    } catch (error) {
      console.error("Failed to load profile", error);
      setLoading(false);
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "profile_pictures");
    const response = await fetch(
      "https://api.cloudinary.com/v1_1/dgadnuyo4/image/upload",
      {
        method: "POST",
        body: formData,
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Cloudinary upload failed");
    }

    return data.secure_url;
  };

  /* ================= PROFILE FUNCTIONS ================= */

  const handleProfileUpdate = async () => {
    try {
      let profileImageUrl = user.profilePic;

      // 1️⃣ Upload to Cloudinary if new image selected
      if (editData.profilePic) {
        profileImageUrl = await uploadToCloudinary(editData.profilePic);
      }

      // 2️⃣ Send only data + URL to backend
      const res = await axios.put(
        `${API}/api/users/profile`,
        {
          name: editData.name,
          phone: editData.phone,
          profilePic: profileImageUrl,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setUser(res.data);
      setPreviewImage(null);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Full error:", error);
      console.error("Response:", error.response?.data);
      alert(error.response?.data?.message || "Error updating profile");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreviewImage(URL.createObjectURL(file));
      setEditData({ ...editData, profilePic: file });
    }
  };

  /* ================= ADDRESS FUNCTIONS ================= */

  const handleAddressInputChange = (e) => {
    const { name, value } = e.target;
    setNewAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();

    // ✅ Validation
    if (
      !newAddress.fullName ||
      !newAddress.phone ||
      !newAddress.addressLine1 ||
      !newAddress.city ||
      !newAddress.state ||
      !newAddress.pincode
    ) {
      return alert("Please fill all required fields");
    }

    if (!/^\d{6}$/.test(newAddress.pincode)) {
      return alert("Enter valid 6-digit pincode");
    }

    if (!/^\d{10}$/.test(newAddress.phone)) {
      return alert("Enter valid 10-digit phone number");
    }

    let updatedAddresses;

    // ✏️ EDIT MODE
    if (editingAddressId) {
      updatedAddresses = addressList.map((addr) => {
        const newAddr = { ...addr };
        delete newAddr._id;

        if ((addr._id || addr.id) === editingAddressId) {
          return { ...newAddr, ...newAddress };
        }

        return newAddr;
      });
    } else {
      //  ADD MODE
      let tempAddress = {
        ...newAddress,
        isDefault: addressList.length === 0,
      };

      updatedAddresses = addressList.map((addr) => {
        const newAddr = { ...addr };
        delete newAddr._id;
        return newAddr;
      });

      // Ensure only ONE default address
      if (tempAddress.isDefault) {
        updatedAddresses = updatedAddresses.map((addr) => {
          const { _id, id, ...rest } = addr;

          return {
            ...rest,
            isDefault: false,
          };
        });
      }

      updatedAddresses.push(tempAddress);
    }

    try {
      const res = await axios.put(
        `${API}/api/users/profile`,
        { addresses: updatedAddresses },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setAddressList(res.data.addresses);

      // 🔄 Reset form
      setNewAddress({
        fullName: "",
        phone: "",
        addressType: "Home",
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        city: "",
        district: "",
        state: "",
        pincode: "",
        country: "India",
        deliveryInstructions: "",
      });

      // 🔥 Exit edit mode
      setEditingAddressId(null);

      alert(editingAddressId ? "Address updated!" : "Address saved!");
    } catch (err) {
      console.error("Failed to sync address with server", err);
      alert("Could not save address.");
    }
  };

  const setDefaultAddress = async (id) => {
    try {
      // Prevent unnecessary API call
      const alreadyDefault = addressList.find(
        (addr) => addr.isDefault && (addr._id || addr.id) === id,
      );

      if (alreadyDefault) return;

      // Ensure only ONE default address
      const updated = addressList.map((addr) => {
        const newAddr = { ...addr };

        delete newAddr._id; // only remove _id

        newAddr.isDefault = (addr._id || addr.id).toString() === id.toString();

        return newAddr;
      });

      // Send updated list to backend
      const res = await axios.put(
        `${API}/api/users/profile`,
        { addresses: updated },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Update state with backend response (source of truth)
      setAddressList(res.data.addresses);
    } catch (err) {
      console.error("Failed to update default address", err);
      alert("Something went wrong while setting default address");
    }
  };

  const logout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("cart");
    localStorage.removeItem("wishlist");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const getAvatarColor = (name) => {
    const colors = [
      "#F44336",
      "#E91E63",
      "#9C27B0",
      "#673AB7",
      "#3F51B5",
      "#2196F3",
      "#03A9F4",
      "#00BCD4",
      "#009688",
      "#4CAF50",
      "#8BC34A",
      "#CDDC39",
      "#FFC107",
      "#FF9800",
      "#FF5722",
    ];

    if (!name) return "#999";

    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center font-medium">
        Loading...
      </div>
    );

  return (
    <>
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-8 md:px-14 pt-[140px] pb-24">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-2xl font-medium">Profile</h1>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-2 text-xl hover:text-red-500 transition-colors"
          >
            <FiLogOut /> Sign Out
          </button>
        </div>

        {user && (
          <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-10">
            {/* LEFT CARD: USER INFO */}
            <div className="relative border-2 border-gray-500 rounded-lg p-6 h-fit bg-white">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`absolute top-4 right-4 border rounded-md p-2 transition-colors ${isEditing ? "bg-red-50 border-red-200 text-red-600" : "hover:bg-zinc-300"}`}
              >
                {isEditing ? <FiX size={16} /> : <FiEdit size={16} />}
              </button>

              <div className="w-32 h-32 mx-auto mb-4 relative group">
                {previewImage || user.profilePic ? (
                  <img
                    src={previewImage || user.profilePic}
                    alt="profile"
                    className={`w-full h-full object-cover rounded-full border-2 ${
                      isEditing
                        ? "border-blue-400 opacity-70"
                        : "border-gray-200"
                    }`}
                  />
                ) : (
                  <div
                    className={`w-full h-full flex items-center justify-center rounded-full border-2 text-4xl font-semibold text-white ${
                      isEditing ? "border-blue-400" : "border-gray-200"
                    }`}
                    style={{ backgroundColor: getAvatarColor(user.name) }}
                  >
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                )}

                {isEditing && (
                  <label className="absolute inset-0 flex items-center justify-center cursor-pointer">
                    <span className="bg-black/50 text-white text-[10px] px-2 py-1 rounded">
                      Change
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleImageChange}
                      accept="image/*"
                    />
                  </label>
                )}
              </div>

              <div className="text-center mb-8 space-y-2">
                {isEditing ? (
                  <div className="flex flex-col gap-2">
                    <input
                      className="border rounded px-2 py-1 text-center text-lg w-full focus:outline-none focus:border-black"
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      placeholder="Name"
                    />
                    <input
                      className="border rounded px-2 py-1 text-center text-sm w-full focus:outline-none focus:border-black"
                      value={editData.phone}
                      onChange={(e) =>
                        setEditData({ ...editData, phone: e.target.value })
                      }
                      placeholder="Phone Number"
                    />
                    <button
                      onClick={handleProfileUpdate}
                      className="mt-2 flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded text-sm font-bold"
                    >
                      <FiSave /> Save Changes
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-lg font-medium">{user.name}</h2>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <p className="text-sm text-gray-500">
                      {user.phone || "Add phone number"}
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-4">
                <Link to="/wallet">
                  <SideButton icon={<FiCreditCard />} label="My wallet" />
                </Link>
                <Link to="/orders">
                  <SideButton icon={<FiPackage />} label="My Orders" />
                </Link>
                <Link to="/transactions">
                  <SideButton icon={<FiRepeat />} label="Transaction History" />
                </Link>
                <SideButton
                  icon={<FiLock />}
                  label="Change password"
                  onClick={() => setShowPasswordModal(true)}
                />
              </div>
            </div>

            {/* RIGHT SECTION: ADDRESSES */}
            <div className="space-y-8">
              <div className="border-2 border-gray-500 rounded-lg p-8">
                <h3 className="text-lg font-medium mb-6">Saved Addresses</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addressList.length > 0 ? (
                    addressList.map((addr) => (
                      <div
                        key={addr._id || addr.id}
                        onClick={() => {
                          if (!editingAddressId) {
                            setDefaultAddress(addr._id || addr.id);
                          }
                        }}
                        className={`p-4 border-2 rounded-lg relative cursor-pointer transition ${
                          addr.isDefault
                            ? "border-black bg-gray-50"
                            : "border-gray-300 hover:bg-gray-100"
                        } ${
                          (addr._id || addr.id) === editingAddressId
                            ? "ring-2 ring-blue-400"
                            : ""
                        }`}
                      >
                        <div className="absolute bottom-2 right-2 flex gap-2">
                          <FiEdit
                            className="cursor-pointer text-blue-500 hover:text-blue-700"
                            onClick={(e) => {
                              e.stopPropagation(); // IMPORTANT
                              handleEditAddress(addr);
                            }}
                          />

                          <FiTrash2
                            className="cursor-pointer text-red-500 hover:text-red-700"
                            onClick={(e) => {
                              e.stopPropagation(); // IMPORTANT
                              handleDeleteAddress(addr._id || addr.id);
                            }}
                          />
                        </div>

                        {addr.isDefault && (
                          <span className="absolute top-2 right-2 text-green-600 flex items-center gap-1 text-xs font-bold">
                            <FiCheckCircle /> Default
                          </span>
                        )}
                        <p className="text-sm font-medium">{addr.fullName}</p>
                        <p className="text-xs text-gray-600">{addr.phone}</p>
                        <p className="text-xs text-gray-600">
                          {addr.addressLine1}
                        </p>
                        <p className="text-xs text-gray-600">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm italic">
                      No addresses saved yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="border-2 border-gray-500 rounded-lg p-8">
                <h3 className="text-lg font-medium mb-8 flex items-center gap-2">
                  <FiPlus />
                  {editingAddressId ? "Edit Address" : "Add New Address"}
                </h3>

                <form onSubmit={handleSaveAddress}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
                    <Input
                      label="Full Name"
                      name="fullName"
                      value={newAddress.fullName}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="Phone"
                      name="phone"
                      value={newAddress.phone}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="Address Line 1"
                      name="addressLine1"
                      value={newAddress.addressLine1}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="Address Line 2"
                      name="addressLine2"
                      value={newAddress.addressLine2}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="Landmark"
                      name="landmark"
                      value={newAddress.landmark}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="City"
                      name="city"
                      value={newAddress.city}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="District"
                      name="district"
                      value={newAddress.district}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="State"
                      name="state"
                      value={newAddress.state}
                      onChange={handleAddressInputChange}
                    />

                    <Input
                      label="Pincode"
                      name="pincode"
                      value={newAddress.pincode}
                      onChange={handleAddressInputChange}
                    />

                    {/* Address Type */}
                    <div>
                      <label className="block text-xs text-gray-500 mb-1 uppercase font-bold tracking-tighter">
                        Address Type
                      </label>
                      <select
                        name="addressType"
                        value={newAddress.addressType}
                        onChange={handleAddressInputChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-black focus:outline-none"
                      >
                        <option value="Home">Home</option>
                        <option value="Office">Office</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Delivery Instructions */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-gray-500 mb-1 uppercase font-bold tracking-tighter">
                        Delivery Instructions
                      </label>
                      <textarea
                        name="deliveryInstructions"
                        value={newAddress.deliveryInstructions}
                        onChange={handleAddressInputChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-black focus:outline-none"
                        placeholder="Optional instructions"
                      />
                    </div>
                  </div>

                  <div className="flex justify-center mt-12 gap-4">
                    <button
                      type="submit"
                      className="bg-black text-white px-14 py-3 text-sm rounded-md uppercase tracking-widest font-semibold hover:bg-zinc-800 transition-all"
                    >
                      {editingAddressId ? "Update Address" : "Save Address"}
                    </button>

                    {editingAddressId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddressId(null);
                          setNewAddress({
                            fullName: "",
                            phone: "",
                            addressType: "Home",
                            addressLine1: "",
                            addressLine2: "",
                            landmark: "",
                            city: "",
                            district: "",
                            state: "",
                            pincode: "",
                            country: "India",
                            deliveryInstructions: "",
                          });
                        }}
                        className="px-6 py-3 border border-red-500 text-red-500 rounded-md hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[320px] text-center shadow-lg">
            <h2 className="text-lg font-semibold mb-3">Confirm Logout</h2>

            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to log out?
            </p>

            <div className="flex justify-center gap-4">
              {/* Cancel */}
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>

              {/* Logout */}
              <button
                onClick={() => {
                  logout();
                  setShowLogoutConfirm(false);
                }}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[320px] shadow-lg">
            <h2 className="text-lg font-semibold mb-4 text-center">
              Change Password
            </h2>

            {/* Current Password */}
            <input
              type="password"
              name="currentPassword"
              placeholder="Current Password"
              value={passwordData.currentPassword}
              onChange={handlePasswordChangeInput}
              className="w-full border rounded-md p-2 mb-3"
            />

            {/* New Password */}
            <input
              type="password"
              name="newPassword"
              placeholder="New Password"
              value={passwordData.newPassword}
              onChange={handlePasswordChangeInput}
              className="w-full border rounded-md p-2 mb-3"
            />

            {/* Confirm Password */}
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm New Password"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChangeInput}
              className="w-full border rounded-md p-2 mb-4"
            />

            <div className="flex justify-between">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 border rounded-md"
              >
                Cancel
              </button>

              <button
                onClick={handleChangePassword}
                className="px-4 py-2 bg-green-600 text-white rounded-md"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

const SideButton = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-center gap-4 border border-gray-300 rounded-lg px-5 py-4 text-sm hover:bg-black hover:text-white transition-all duration-300"
  >
    <span className="text-lg">{icon}</span>
    <span>{label}</span>
  </button>
);

const Input = ({ label, name, value, onChange }) => (
  <div>
    <label className="block text-xs text-gray-500 mb-1 uppercase font-bold tracking-tighter">
      {label}
    </label>
    <input
      type="text"
      name={name}
      value={value}
      onChange={onChange}
      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-black focus:outline-none transition-colors"
      required
    />
  </div>
);

export default Profile;
