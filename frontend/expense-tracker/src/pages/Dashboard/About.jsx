import React, { useState, useEffect } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import toast from "react-hot-toast";
import {
  LuMail,
  LuUser,
  LuMessageSquare,
  LuLayoutDashboard,
} from "react-icons/lu";

// Twemoji helper – koristi jsdelivr CDN koji pouzdano radi sa ZWJ emojijima
const Twemoji = ({ emoji, size = 48 }) => {
  // Konvertuj svaki Unicode code point u hex, uključujući ZWJ (200d) i variation selectors
  const codePoint = [...emoji]
    .map((c) => c.codePointAt(0).toString(16).toLowerCase())
    .filter((cp) => cp !== "fe0f") // ukloni variation selector-16, Twemoji ga ne koristi uvijek
    .join("-");

  const src = `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codePoint}.svg`;

  return (
    <img
      src={src}
      alt={emoji}
      width={size}
      height={size}
      draggable={false}
      style={{ userSelect: "none" }}
    />
  );
};

const TEAM = [
  {
    name: "Munevera Plojovic",
    role: "Lead Developer",
    emoji: "👩‍💻",
    bg: "bg-purple-100",
    text: "text-purple-700",
  },
  {
    name: "Design Team",
    role: "UI / UX Designer",
    emoji: "🎨",
    bg: "bg-pink-100",
    text: "text-pink-700",
  },
  {
    name: "Backend Team",
    role: "API & Database",
    emoji: "⚙️",
    bg: "bg-blue-100",
    text: "text-blue-700",
  },
];

const STATS = [
  { value: "100%", label: "Open Source" },
  { value: "∞", label: "Transakcija" },
  { value: "24/7", label: "Dostupnost" },
];

const About = () => {
  useUserAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!name || !email || !message) {
      toast.error("Molimo popunite sva polja!");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.post(API_PATH.CONTACT.SEND_MESSAGE, {
        name,
        email,
        message,
      });
      toast.success("Poruka poslana! Javit ćemo se uskoro.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      toast.error("Greška pri slanju. Pokušaj ponovo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout activeMenu="About">
      <div className="my-5 mx-auto max-w-4xl">
        {/* Hero */}
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100 mb-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-2xl mb-4">
            <LuLayoutDashboard className="text-3xl text-purple-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Spend<span className="text-purple-600">Wise</span>
          </h1>
          <p className="text-gray-500 text-sm font-medium uppercase tracking-widest mb-4">
            Smart Finance Tracker
          </p>
          <p className="text-gray-600 text-base max-w-2xl mx-auto leading-relaxed">
            SpendWise je moderna aplikacija za praćenje ličnih finansija. Naša
            misija je da ti pomognemo da imaš potpunu kontrolu nad prihodima i
            troškovima — jasno, pregledno i bez stresa.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-0 sm:gap-8 mt-8 pt-6 border-t border-gray-100">
            {STATS.map(({ value, label }, i) => (
              <React.Fragment key={label}>
                {i > 0 && (
                  <>
                    <div className="block sm:hidden w-3/4 h-px bg-gray-100 my-4" />
                    <div className="hidden sm:block w-px h-10 bg-gray-200" />
                  </>
                )}
                <div className="text-center py-1">
                  <p className="text-2xl font-bold text-purple-600">{value}</p>
                  <p className="text-xs text-gray-500 mt-1">{label}</p>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">Naš Tim</h2>
          <p className="text-sm text-gray-400 mb-6">
            Ljudi koji stoje iza SpendWise-a
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="flex flex-col items-center p-6 rounded-xl border border-gray-100 hover:border-purple-200 hover:shadow-sm transition-all"
              >
                <div
                  className={`w-16 h-16 ${member.bg} rounded-full flex items-center justify-center mb-3`}
                >
                  {/* Twemoji — Apple/Twitter stil emoji */}
                  <Twemoji emoji={member.emoji} size={36} />
                </div>
                <p className="font-semibold text-gray-900 text-sm text-center">
                  {member.name}
                </p>
                <span
                  className={`text-xs font-medium ${member.text} mt-1 px-3 py-1 ${member.bg} rounded-full`}
                >
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">
            Kontaktiraj Nas
          </h2>
          <p className="text-sm text-gray-400 mb-6">
            Imaš pitanje ili prijedlog? Javi nam se!
          </p>

          <div className="mb-4">
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              Ime i Prezime
            </label>
            <div className="relative">
              <LuUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tvoje ime"
                className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
              />
            </div>
          </div>

          <div className="mb-4">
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

          <div className="mb-6">
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              Poruka
            </label>
            <div className="relative">
              <LuMessageSquare className="absolute left-3 top-3.5 text-gray-400 text-sm" />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Napiši svoju poruku..."
                rows={4}
                className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition resize-none"
              />
            </div>
          </div>

          <button
            onClick={handleSend}
            disabled={loading}
            className="w-full bg-primary text-white text-sm font-medium py-3 rounded-lg hover:bg-purple-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Šaljem..." : "Pošalji Poruku"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default About;
