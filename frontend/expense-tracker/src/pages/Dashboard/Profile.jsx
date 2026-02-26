import React, { useContext, useState, useRef } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { UserContext } from "../../context/userContext";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import { useUserAuth } from "../../hooks/useUserAuth";
import uploadImage from "../../utils/uploadImage";
import toast from "react-hot-toast";
import {
  LuUser,
  LuMail,
  LuCamera,
  LuLock,
  LuShieldCheck,
} from "react-icons/lu";
import CharAvatar from "../../components/Cards/CharAvatar";

const Profile = () => {
  useUserAuth();
  const { user, updateUser } = useContext(UserContext);

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileImageUrl, setProfileImageUrl] = useState(
    user?.profileImageUrl || "",
  );
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Preview lokalno odmah
    const localPreview = URL.createObjectURL(file);
    setProfileImageUrl(localPreview);

    setImageUploading(true);
    try {
      const data = await uploadImage(file);
      if (data?.imageUrl) {
        setProfileImageUrl(data.imageUrl);
        toast.success("Slika uspješno uploadovana!");
      }
    } catch (err) {
      toast.error("Greška pri uploadu slike.");
      setProfileImageUrl(user?.profileImageUrl || "");
    } finally {
      setImageUploading(false);
    }
  };

  const handleSave = async () => {
    if (!fullName || !email) {
      toast.error("Ime i email su obavezni!");
      return;
    }

    setLoading(true);
    try {
      const payload = { fullName, email, profileImageUrl };
      if (newPassword) {
        payload.oldPassword = oldPassword;
        payload.newPassword = newPassword;
      }

      const response = await axiosInstance.put(
        API_PATH.AUTH.UPDATE_PROFILE,
        payload,
      );

      if (response.data?.user) {
        if (typeof updateUser === "function") {
          updateUser(response.data.user);
        }
        toast.success("🛠️ Profil uspješno ažuriran!");
        setOldPassword("");
        setNewPassword("");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Nešto je pošlo po zlu";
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
          <h2 className="text-2xl font-semibold text-gray-900">Moj Profil</h2>
          <p className="text-sm text-gray-500 mt-1">
            Upravljaj ličnim informacijama i sigurnosnim postavkama
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">
          {/* Avatar upload */}
          <div className="flex items-center gap-4 mb-8">
            <div className="relative group">
              {(profileImageUrl && !profileImageUrl.startsWith("blob:")) ||
              (profileImageUrl && profileImageUrl.startsWith("blob:")) ? (
                profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-2 border-purple-200"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <CharAvatar
                    fullName={fullName}
                    width="w-20"
                    height="h-20"
                    style="text-xl"
                  />
                )
              ) : (
                <CharAvatar
                  fullName={fullName}
                  width="w-20"
                  height="h-20"
                  style="text-xl"
                />
              )}

              {/* Overlay dugme za upload */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={imageUploading}
                className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                {imageUploading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <LuCamera className="text-white text-xl" />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            <div>
              <p className="font-semibold text-gray-900 text-lg">
                {fullName || "Tvoje Ime"}
              </p>
              <p className="text-sm text-gray-500">
                {email || "tvoj@email.com"}
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={imageUploading}
                className="text-xs text-purple-600 hover:text-purple-700 font-medium mt-1 flex items-center gap-1"
              >
                <LuCamera className="text-xs" />
                {imageUploading ? "Uploadujem..." : "Promijeni sliku"}
              </button>
            </div>
          </div>

          {/* ── General Info ── */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4 flex items-center gap-2">
              <LuUser className="text-purple-600" /> Opće Informacije
            </h3>

            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Ime i Prezime
              </label>
              <div className="relative">
                <LuUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tvoje ime i prezime"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Email Adresa
              </label>
              <div className="relative">
                <LuMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tvoj@email.com"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100 my-6" />

          {/* ── Security ── */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1 flex items-center gap-2">
              <LuShieldCheck className="text-purple-600" /> Sigurnost
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Ostavi prazno ako ne želiš mijenjati lozinku
            </p>

            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Trenutna Lozinka
              </label>
              <div className="relative">
                <LuLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Unesi trenutnu lozinku"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Nova Lozinka
              </label>
              <div className="relative">
                <LuLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Unesi novu lozinku"
                  className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={loading || imageUploading}
            className="w-full bg-primary text-white text-sm font-medium py-3 rounded-lg hover:bg-purple-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Čuvam..." : "✅ Sačuvaj Promjene"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
