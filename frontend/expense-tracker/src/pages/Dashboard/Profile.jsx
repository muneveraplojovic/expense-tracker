import React, { useContext, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { UserContext } from "../../context/userContext";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import { useUserAuth } from "../../hooks/useUserAuth";
import toast from "react-hot-toast";
import { LuUser, LuMail, LuImage, LuLock, LuShieldCheck } from "react-icons/lu";
import CharAvatar from "../../components/Cards/CharAvatar";

const Profile = () => {
  useUserAuth();
  const { user, updateUser } = useContext(UserContext);

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileImageUrl, setProfileImageUrl] = useState(user?.profileImageUrl || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!fullName || !email) {
      toast.error("Name and email are required!");
      return;
    }

    setLoading(true);
    try {
      const payload = { fullName, email, profileImageUrl };
      if (newPassword) {
        payload.oldPassword = oldPassword;
        payload.newPassword = newPassword;
      }

      const response = await axiosInstance.put(API_PATH.AUTH.UPDATE_PROFILE, payload);

      if (response.data?.user) {
        // Ažuriraj user u contextu ako imaš updateUser, ili samo reloaduj
        if (typeof updateUser === "function") {
          updateUser(response.data.user);
        }
        toast.success("🛠️ Profile updated successfully!");
        setOldPassword("");
        setNewPassword("");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout activeMenu="Profile">
      <div className="my-5 mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">My Profile</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your personal information and security settings</p>
        </div>

        {/* Main Card */}
        <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">

          {/* Avatar preview */}
          <div className="flex items-center gap-4 mb-8">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border-2 border-purple-200"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : (
              <CharAvatar
                fullName={fullName}
                width="w-20"
                height="h-20"
                style="text-xl"
              />
            )}
            <div>
              <p className="font-semibold text-gray-900 text-lg">{fullName || "Your Name"}</p>
              <p className="text-sm text-gray-500">{email || "your@email.com"}</p>
            </div>
          </div>

          {/* ── General Info ── */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4 flex items-center gap-2">
              <LuUser className="text-purple-600" /> General Info
            </h3>

            {/* Full Name */}
            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <LuUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <LuMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>

            {/* Profile Image URL */}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Profile Image URL
              </label>
              <div className="relative">
                <LuImage className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={profileImageUrl}
                  onChange={(e) => setProfileImageUrl(e.target.value)}
                  placeholder="https://example.com/your-photo.jpg"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>
          </div>

          {/* Divider */}
          <hr className="border-gray-100 my-6" />

          {/* ── Security ── */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1 flex items-center gap-2">
              <LuShieldCheck className="text-purple-600" /> Security
            </h3>
            <p className="text-xs text-gray-400 mb-4">Leave blank if you don't want to change your password</p>

            {/* Current Password */}
            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <LuLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                New Password
              </label>
              <div className="relative">
                <LuLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-primary text-white text-sm font-medium py-3 rounded-lg hover:bg-purple-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "✅ Save Changes"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;