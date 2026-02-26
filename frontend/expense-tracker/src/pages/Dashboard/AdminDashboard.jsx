import React, { useEffect, useState, useContext } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import InfoCard from "../../components/Cards/InfoCard";
import CharAvatar from "../../components/Cards/CharAvatar.jsx";
import FinanceOverview from "../../components/Dashboard/FinanceOverview.jsx";
import { UserContext } from "../../context/userContext";
import toast from "react-hot-toast";
import moment from "moment";
import {
  LuUsers,
  LuTrendingUp,
  LuTrendingDown,
  LuTrash2,
  LuBan,
  LuCircleCheck,
  LuMegaphone,
  LuMail,
  LuMailOpen,
  LuLayoutDashboard,
  LuActivity,
  LuCrown,
  LuSend,
  LuToggleLeft,
  LuToggleRight,
} from "react-icons/lu";

const TABS = ["Overview", "Users", "Announcements", "Inbox"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const Avatar = ({ user: u, size = "w-9 h-9", text = "text-xs" }) => {
  const [hasError, setHasError] = useState(false);

  return u?.profileImageUrl && !hasError ? (
    <img
      src={u.profileImageUrl}
      onError={() => setHasError(true)}
      alt={u.fullName}
      className={`${size} rounded-full object-cover`}
    />
  ) : (
    <CharAvatar
      fullName={u?.fullName}
      width={size.split(" ")[0]}
      height={size.split(" ")[1]}
      style={text}
    />
  );
};

const EmptyState = ({ emoji, message }) => (
  <div className="flex flex-col items-center justify-center py-14 text-gray-400">
    <span className="text-4xl mb-3">{emoji}</span>
    <p className="text-sm">{message}</p>
  </div>
);

const Spinner = () => (
  <div className="flex justify-center items-center py-16">
    <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
  </div>
);

// ─── Tab 1: Overview ──────────────────────────────────────────────────────────
const OverviewTab = ({ data }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FinanceOverview
        totalBalance={
          (data?.totalSystemIncome ?? 0) - (data?.totalSystemExpense ?? 0)
        }
        totalIncome={data?.totalSystemIncome ?? 0}
        totalExpense={data?.totalSystemExpense ?? 0}
      />

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h5 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <LuLayoutDashboard className="text-purple-500" /> System Summary
        </h5>
        <div className="flex flex-col divide-y divide-gray-50">
          {[
            {
              label: "Registered Users",
              value: data?.totalUsers ?? "—",
              color: "text-gray-800",
            },
            {
              label: "Total Income (All Users)",
              value:
                data?.totalSystemIncome != null
                  ? `+$${data.totalSystemIncome.toLocaleString()}`
                  : "—",
              color: "text-green-600",
            },
            {
              label: "Total Expense (All Users)",
              value:
                data?.totalSystemExpense != null
                  ? `-$${data.totalSystemExpense.toLocaleString()}`
                  : "—",
              color: "text-red-500",
            },
            {
              label: "Net Balance",
              value:
                data != null
                  ? `$${((data.totalSystemIncome ?? 0) - (data.totalSystemExpense ?? 0)).toLocaleString()}`
                  : "—",
              color:
                (data?.totalSystemIncome ?? 0) -
                  (data?.totalSystemExpense ?? 0) >=
                0
                  ? "text-green-600 font-bold text-base"
                  : "text-red-500 font-bold text-base",
            },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex justify-between items-center py-3">
              <span className="text-sm text-gray-500">{label}</span>
              <span className={`text-sm font-semibold ${color}`}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h5 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <LuActivity className="text-purple-500" /> Recent Activity
        </h5>
        {!data?.recentActivity?.length ? (
          <EmptyState emoji="💤" message="No recent activity" />
        ) : (
          <div className="flex flex-col divide-y divide-gray-50">
            {data.recentActivity.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-3">
                  {item.emoji?.startsWith("http") ? (
                    <img
                      src={item.emoji}
                      alt=""
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <span className="text-xl w-8 text-center">
                      {item.emoji || "💸"}
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-400">
                      {item.userId?.fullName || "Unknown"} ·{" "}
                      {moment(item.date).format("D MMM")}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${item.type === "income" ? "text-green-500" : "text-red-500"}`}
                >
                  {item.type === "income" ? "+" : "-"}$
                  {item.amount?.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Spenders & Earners */}
      <div className="flex flex-col gap-5">
        {[
          {
            title: "Top Spenders",
            list: data?.topSpenders,
            color: "text-red-500",
            sign: "-",
            emoji: "🔥",
          },
          {
            title: "Top Earners",
            list: data?.topEarners,
            color: "text-green-500",
            sign: "+",
            emoji: "💰",
          },
        ].map(({ title, list, color, sign, emoji }) => (
          <div
            key={title}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100"
          >
            <h5 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <LuCrown className="text-purple-500" /> {emoji} {title}
            </h5>
            {!list?.length ? (
              <p className="text-sm text-gray-400 py-3 text-center">
                No data yet
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-gray-50">
                {list.map((item, i) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-gray-300 w-4">
                        #{i + 1}
                      </span>
                      <Avatar
                        user={item.user}
                        size="w-7 h-7"
                        text="text-[10px]"
                      />
                      <span className="text-sm text-gray-700">
                        {item.user?.fullName}
                      </span>
                    </div>
                    <span className={`text-sm font-semibold ${color}`}>
                      {sign}${item.total?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Tab 2: Users ─────────────────────────────────────────────────────────────
const UsersTab = ({
  data,
  currentUserId,
  onDelete,
  onBan,
  deletingId,
  banningId,
}) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
      <h5 className="text-base font-semibold text-gray-800 flex items-center gap-2">
        <LuUsers className="text-purple-500" /> Manage Users
      </h5>
      <span className="text-xs text-gray-400">
        {data?.users?.length ?? 0} users
      </span>
    </div>

    {!data?.users?.length ? (
      <EmptyState emoji="👥" message="No users found" />
    ) : (
      <div className="divide-y divide-gray-50">
        {data.users.map((u) => (
          <div
            key={u._id}
            className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar user={u} size="w-10 h-10" />
                {u.isBanned && (
                  <span className="absolute -bottom-1 -right-1 bg-red-500 rounded-full p-0.5">
                    <LuBan className="text-white text-[10px]" />
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {u.fullName}
                </p>
                <p className="text-xs text-gray-400">{u.email}</p>
                <p className="text-[10px] text-gray-300 mt-0.5">
                  Joined {moment(u.createdAt).format("D MMM YYYY")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${u.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"}`}
              >
                {u.role === "admin" ? "👑 Admin" : "User"}
              </span>

              {u.isBanned && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-600">
                  Banned
                </span>
              )}

              {u._id !== currentUserId && (
                <>
                  <button
                    onClick={() => onBan(u._id, u.fullName, u.isBanned)}
                    disabled={banningId === u._id}
                    title={u.isBanned ? "Unban user" : "Ban user"}
                    className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors disabled:opacity-40 ${u.isBanned ? "text-green-500 hover:bg-green-50" : "text-orange-400 hover:bg-orange-50"}`}
                  >
                    {banningId === u._id ? (
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin" />
                    ) : u.isBanned ? (
                      <LuCircleCheck className="text-base" />
                    ) : (
                      <LuBan className="text-base" />
                    )}
                  </button>

                  <button
                    onClick={() => onDelete(u._id, u.fullName)}
                    disabled={deletingId === u._id}
                    title="Delete user"
                    className="flex items-center justify-center w-8 h-8 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-40"
                  >
                    {deletingId === u._id ? (
                      <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                    ) : (
                      <LuTrash2 className="text-base" />
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ─── Tab 3: Announcements ─────────────────────────────────────────────────────
const AnnouncementsTab = ({
  announcements,
  loadingAnn,
  onCreate,
  onDelete,
  onToggle,
}) => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!title.trim() || !message.trim()) {
      toast.error("Please fill in both title and message");
      return;
    }
    setSaving(true);
    await onCreate(title, message);
    setTitle("");
    setMessage("");
    setSaving(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
        <h5 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
          <LuMegaphone className="text-purple-500" /> New Announcement
        </h5>

        <div className="mb-4">
          <label className="text-sm font-medium text-slate-700 block mb-1.5">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Scheduled Maintenance"
            className="w-full text-sm bg-white text-slate-800 px-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition"
          />
        </div>

        <div className="mb-5">
          <label className="text-sm font-medium text-slate-700 block mb-1.5">
            Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write the announcement text..."
            rows={4}
            className="w-full text-sm bg-white text-slate-800 px-4 py-2.5 rounded-lg border border-slate-300 outline-none focus:border-purple-400 transition resize-none"
          />
        </div>

        <button
          onClick={handleCreate}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-primary text-white text-sm font-medium py-2.5 rounded-lg hover:bg-purple-700 transition disabled:opacity-60"
        >
          {saving ? (
            <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <LuSend />
          )}
          {saving ? "Posting..." : "Post Announcement"}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100">
          <h5 className="text-base font-semibold text-gray-800">
            Posted Announcements
          </h5>
        </div>

        {loadingAnn ? (
          <Spinner />
        ) : !announcements?.length ? (
          <EmptyState emoji="📢" message="No announcements yet" />
        ) : (
          <div className="divide-y divide-gray-50">
            {announcements.map((ann) => (
              <div key={ann._id} className="px-6 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {ann.title}
                      </p>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${ann.isActive ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"}`}
                      >
                        {ann.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">
                      {ann.message}
                    </p>
                    <p className="text-[10px] text-gray-300 mt-1.5">
                      {moment(ann.createdAt).fromNow()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => onToggle(ann._id)}
                      title={ann.isActive ? "Hide" : "Show"}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-purple-500 transition-colors"
                    >
                      {ann.isActive ? (
                        <LuToggleRight className="text-lg text-purple-500" />
                      ) : (
                        <LuToggleLeft className="text-lg" />
                      )}
                    </button>
                    <button
                      onClick={() => onDelete(ann._id)}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <LuTrash2 className="text-base" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Tab 4: Inbox ─────────────────────────────────────────────────────────────
const InboxTab = ({ messages, loadingInbox, onRead, onDelete }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
      <h5 className="text-base font-semibold text-gray-800 flex items-center gap-2">
        <LuMail className="text-purple-500" /> Contact Messages
      </h5>
      <span className="text-xs text-gray-400">
        {messages?.filter((m) => !m.isRead).length ?? 0} unread
      </span>
    </div>

    {loadingInbox ? (
      <Spinner />
    ) : !messages?.length ? (
      <EmptyState emoji="📭" message="No messages yet" />
    ) : (
      <div className="divide-y divide-gray-50">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`px-6 py-4 transition-colors ${!msg.isRead ? "bg-purple-50/40" : "hover:bg-gray-50"}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {!msg.isRead && (
                    <span className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0" />
                  )}
                  <p className="text-sm font-semibold text-gray-800">
                    {msg.name}
                  </p>
                  <span className="text-xs text-gray-400">{msg.email}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {msg.message}
                </p>
                <p className="text-[10px] text-gray-300 mt-1.5">
                  {moment(msg.createdAt).format("D MMM YYYY · HH:mm")}
                </p>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                {!msg.isRead && (
                  <button
                    onClick={() => onRead(msg._id)}
                    title="Mark as read"
                    className="flex items-center justify-center w-8 h-8 rounded-lg text-purple-400 hover:bg-purple-50 hover:text-purple-600 transition-colors"
                  >
                    <LuMailOpen className="text-base" />
                  </button>
                )}
                <button
                  onClick={() => onDelete(msg._id)}
                  title="Delete"
                  className="flex items-center justify-center w-8 h-8 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LuTrash2 className="text-base" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminDashboard = () => {
  useUserAuth();
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [activeTab, setActiveTab] = useState("Overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnn, setLoadingAnn] = useState(false);

  const [messages, setMessages] = useState([]);
  const [loadingInbox, setLoadingInbox] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [banningId, setBanningId] = useState(null);

  useEffect(() => {
    if (user && user.role !== "admin") navigate("/dashboard");
  }, [user, navigate]);

  const fetchAdminData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATH.ADMIN.GET_DASHBOARD);
      if (response.data) setData(response.data);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnnouncements = async () => {
    setLoadingAnn(true);
    try {
      const res = await axiosInstance.get(API_PATH.ADMIN.GET_ANNOUNCEMENTS);
      setAnnouncements(res.data);
    } catch {
      toast.error("Failed to load announcements");
    } finally {
      setLoadingAnn(false);
    }
  };

  const fetchInbox = async () => {
    setLoadingInbox(true);
    try {
      const res = await axiosInstance.get(API_PATH.ADMIN.GET_INBOX);
      setMessages(res.data);
    } catch {
      toast.error("Failed to load messages");
    } finally {
      setLoadingInbox(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  useEffect(() => {
    if (activeTab === "Announcements" && !announcements.length)
      fetchAnnouncements();
    if (activeTab === "Inbox" && !messages.length) fetchInbox();
  }, [activeTab]);

  const handleDeleteUser = async (userId, userName) => {
    if (
      !window.confirm(
        `Delete "${userName}" and ALL their data? This cannot be undone.`,
      )
    )
      return;
    setDeletingId(userId);
    try {
      await axiosInstance.delete(API_PATH.ADMIN.DELETE_USER(userId));
      toast.success(`"${userName}" deleted`);
      setData((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u._id !== userId),
        totalUsers: prev.totalUsers - 1,
      }));
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  const handleBanUser = async (userId, userName, isBanned) => {
    setBanningId(userId);
    try {
      await axiosInstance.put(API_PATH.ADMIN.BAN_USER(userId));
      toast.success(`"${userName}" ${isBanned ? "unbanned" : "banned"}`);
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u._id === userId ? { ...u, isBanned: !u.isBanned } : u,
        ),
      }));
    } catch {
      toast.error("Failed to update ban status");
    } finally {
      setBanningId(null);
    }
  };

  const handleCreateAnnouncement = async (title, message) => {
    try {
      const res = await axiosInstance.post(API_PATH.ADMIN.CREATE_ANNOUNCEMENT, {
        title,
        message,
      });
      setAnnouncements((prev) => [res.data, ...prev]);
      toast.success("Announcement posted!");
    } catch {
      toast.error("Failed to post announcement");
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.ADMIN.DELETE_ANNOUNCEMENT(id));
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
      toast.success("Announcement deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleToggleAnnouncement = async (id) => {
    try {
      const res = await axiosInstance.patch(
        API_PATH.ADMIN.TOGGLE_ANNOUNCEMENT(id),
      );
      setAnnouncements((prev) =>
        prev.map((a) => (a._id === id ? res.data : a)),
      );
    } catch {
      toast.error("Failed to toggle");
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await axiosInstance.patch(API_PATH.ADMIN.MARK_MESSAGE_READ(id));
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, isRead: true } : m)),
      );
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.ADMIN.DELETE_MESSAGE(id));
      setMessages((prev) => prev.filter((m) => m._id !== id));
      toast.success("Message deleted");
    } catch {
      toast.error("Failed to delete message");
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <DashboardLayout activeMenu="Admin">
      <div className="my-5 mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800"> Admin Panel</h1>
          <p className="text-sm text-gray-500 mt-1">
            Full system overview — all users, income and expenses
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <InfoCard
            icon={<LuUsers />}
            label="Total Users"
            value={data?.totalUsers ?? "—"}
            color="bg-violet-500"
          />
          <InfoCard
            icon={<LuTrendingUp />}
            label="Total System Income"
            value={
              data?.totalSystemIncome != null
                ? `$${data.totalSystemIncome.toLocaleString()}`
                : "—"
            }
            color="bg-green-500"
          />
          <InfoCard
            icon={<LuTrendingDown />}
            label="Total System Expense"
            value={
              data?.totalSystemExpense != null
                ? `$${data.totalSystemExpense.toLocaleString()}`
                : "—"
            }
            color="bg-red-500"
          />
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 md:flex items-center gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-full md:w-fit">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === tab
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                {tab}
                {tab === "Inbox" && unreadCount > 0 && (
                  <span className="md:absolute md:-top-1 md:-right-1 w-4 h-4 bg-purple-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {loading ? (
          <Spinner />
        ) : (
          <>
            {activeTab === "Overview" && <OverviewTab data={data} />}
            {activeTab === "Users" && (
              <UsersTab
                data={data}
                currentUserId={user?._id}
                onDelete={handleDeleteUser}
                onBan={handleBanUser}
                deletingId={deletingId}
                banningId={banningId}
              />
            )}
            {activeTab === "Announcements" && (
              <AnnouncementsTab
                announcements={announcements}
                loadingAnn={loadingAnn}
                onCreate={handleCreateAnnouncement}
                onDelete={handleDeleteAnnouncement}
                onToggle={handleToggleAnnouncement}
              />
            )}
            {activeTab === "Inbox" && (
              <InboxTab
                messages={messages}
                loadingInbox={loadingInbox}
                onRead={handleMarkRead}
                onDelete={handleDeleteMessage}
              />
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
