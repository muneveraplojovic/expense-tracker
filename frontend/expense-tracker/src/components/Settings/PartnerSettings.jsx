import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import toast from "react-hot-toast";
import { LuUsers, LuMail, LuLink, LuUnlink, LuClock, LuHeart } from "react-icons/lu";
import CharAvatar from "../Cards/CharAvatar";

const PartnerSettings = () => {
  const [status, setStatus] = useState("none"); // none | pending | linked
  const [role, setRole] = useState("none");     // sender | receiver | none
  const [linkedUser, setLinkedUser] = useState(null);
  const [partnerEmail, setPartnerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchStatus = async () => {
    try {
      const res = await axiosInstance.get(API_PATH.PARTNER.STATUS);
      setStatus(res.data.invitationStatus);
      setRole(res.data.invitationRole);
      setLinkedUser(res.data.linkedUser);
    } catch (err) {
      // tiho ignorišemo
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSendInvitation = async () => {
    if (!partnerEmail.trim()) {
      toast.error("Unesi email partnera.");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.post(API_PATH.PARTNER.SEND_INVITATION, {
        partnerEmail,
      });
      toast.success("Pozivnica poslana! 📨");
      setPartnerEmail("");
      fetchStatus();
    } catch (err) {
      toast.error(err.response?.data?.message || "Greška pri slanju.");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setLoading(true);
    try {
      await axiosInstance.post(API_PATH.PARTNER.ACCEPT_INVITATION);
      toast.success("Nalozi su uspješno povezani! 🎉");
      fetchStatus();
    } catch (err) {
      toast.error(err.response?.data?.message || "Greška.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlink = async () => {
    setLoading(true);
    try {
      await axiosInstance.post(API_PATH.PARTNER.UNLINK);
      toast.success("Veza prekinuta.");
      fetchStatus();
    } catch (err) {
      toast.error(err.response?.data?.message || "Greška.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      {/* Header */}
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1 flex items-center gap-2">
        <LuUsers className="text-purple-600" /> Zajednički Nalog
      </h3>
      <p className="text-xs text-gray-400 mb-6">
        Poveži se sa partnerom i pratite finansije zajedno
      </p>

      {/* ── STATUS: NONE ─────────────────────────────────────── */}
      {status === "none" && (
        <div>
          <p className="text-sm text-gray-600 mb-4">
            Nisi povezan/a ni sa kim. Unesi email svog partnera da pošalješ pozivnicu.
          </p>
          <div className="relative mb-3">
            <LuMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="email"
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendInvitation()}
              placeholder="partner@email.com"
              className="w-full text-sm bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
            />
          </div>
          <button
            onClick={handleSendInvitation}
            disabled={loading}
            className="w-full bg-purple-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-purple-700 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <LuLink className="text-sm" />
            {loading ? "Šaljem..." : "Pošalji Pozivnicu"}
          </button>
        </div>
      )}

      {/* ── STATUS: PENDING (Ti si poslao/la) ────────────────── */}
      {status === "pending" && role === "sender" && (
        <div>
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <LuClock className="text-amber-500 text-xl flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                Čeka se odgovor
              </p>
              <p className="text-xs text-amber-600 mt-0.5">
                Poslana pozivnica za{" "}
                <span className="font-semibold">
                  {linkedUser?.email || "partnera"}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={handleUnlink}
            disabled={loading}
            className="w-full bg-gray-100 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-200 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            {loading ? "Otklanjanm..." : "❌ Otkaži Pozivnicu"}
          </button>
        </div>
      )}

      {/* ── STATUS: PENDING (Neko je pozvao tebe) ────────────── */}
      {status === "pending" && role === "receiver" && (
        <div>
          <div className="flex items-center gap-3 mb-5">
            {linkedUser?.profileImageUrl ? (
              <img
                src={linkedUser.profileImageUrl}
                alt={linkedUser.fullName}
                className="w-12 h-12 rounded-full object-cover border-2 border-purple-200"
              />
            ) : (
              <CharAvatar
                fullName={linkedUser?.fullName || "?"}
                width="w-12"
                height="h-12"
                style="text-base"
              />
            )}
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {linkedUser?.fullName || "Nepoznat korisnik"}
              </p>
              <p className="text-xs text-gray-500">{linkedUser?.email}</p>
              <p className="text-xs text-purple-600 font-medium mt-0.5">
                želi da poveže vaše naloge 💌
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAccept}
              disabled={loading}
              className="flex-1 bg-purple-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-purple-700 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? "..." : "✅ Prihvati"}
            </button>
            <button
              onClick={handleUnlink}
              disabled={loading}
              className="flex-1 bg-gray-100 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-200 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? "..." : "❌ Odbij"}
            </button>
          </div>
        </div>
      )}

      {/* ── STATUS: LINKED ────────────────────────────────────── */}
      {status === "linked" && (
        <div>
          <div className="flex items-center gap-3 bg-purple-50 border border-purple-200 rounded-xl p-4 mb-5">
            <LuHeart className="text-purple-500 text-xl flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-purple-800">
                Povezani ste! 🎉
              </p>
              <p className="text-xs text-purple-600 mt-0.5 truncate">
                Dijele finansije sa{" "}
                <span className="font-semibold">{linkedUser?.fullName}</span>
              </p>
            </div>
            {linkedUser?.profileImageUrl ? (
              <img
                src={linkedUser.profileImageUrl}
                alt={linkedUser.fullName}
                className="w-10 h-10 rounded-full object-cover border-2 border-purple-300 flex-shrink-0"
              />
            ) : (
              <CharAvatar
                fullName={linkedUser?.fullName || "?"}
                width="w-10"
                height="h-10"
                style="text-sm"
              />
            )}
          </div>
          <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3 mb-4">
            Svi prihodi i troškovi su sada zajednički vidljivi.
          </div>
          <button
            onClick={handleUnlink}
            disabled={loading}
            className="w-full bg-red-50 text-red-600 border border-red-200 text-sm font-medium py-2.5 rounded-lg hover:bg-red-100 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <LuUnlink className="text-sm" />
            {loading ? "Prekidam..." : "Prekini Vezu"}
          </button>
        </div>
      )}
    </div>
  );
};

export default PartnerSettings;