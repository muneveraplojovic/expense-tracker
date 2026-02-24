import React, { useEffect, useState, useContext } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import InfoCard from "../../components/Cards/InfoCard";
import { LuUsers, LuTrendingUp, LuTrendingDown, LuTrash2 } from "react-icons/lu";
import FinanceOverview from "../../components/Dashboard/FinanceOverview.jsx";
import CharAvatar from "../../components/Cards/CharAvatar.jsx";
import toast from "react-hot-toast";
import { UserContext } from "../../context/userContext";

const AdminDashboard = () => {
  useUserAuth();
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Zastiti rutu - samo admin moze da vidi ovu stranicu
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const fetchAdminData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATH.ADMIN.GET_DASHBOARD);
      if (response.data) setData(response.data);
    } catch (error) {
      toast.error("Failed to load admin data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete "${userName}" and ALL their data? This cannot be undone.`)) {
      return;
    }

    setDeletingId(userId);
    try {
      await axiosInstance.delete(API_PATH.ADMIN.DELETE_USER(userId));
      toast.success(`User "${userName}" deleted successfully`);
      // Ukloni korisnika iz lokalne liste bez ponovnog fetcha
      setData((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u._id !== userId),
        totalUsers: prev.totalUsers - 1,
      }));
    } catch (error) {
      toast.error("Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout activeMenu="Admin">
      <div className="my-5 mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            👑 Admin Panel
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Full system overview — all users, income and expenses
          </p>
        </div>

        {/* Top 3 kartice */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

        {/* Grafikon - recycled FinanceOverview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <FinanceOverview
            totalBalance={(data?.totalSystemIncome ?? 0) - (data?.totalSystemExpense ?? 0)}
            totalIncome={data?.totalSystemIncome ?? 0}
            totalExpense={data?.totalSystemExpense ?? 0}
          />

          {/* System activity summary */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h5 className="text-lg font-semibold mb-4">System Summary</h5>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500 text-sm">Registered Users</span>
                <span className="font-semibold text-gray-800">{data?.totalUsers ?? "—"}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500 text-sm">Total Income (All Users)</span>
                <span className="font-semibold text-green-600">
                  {data?.totalSystemIncome != null
                    ? `+$${data.totalSystemIncome.toLocaleString()}`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500 text-sm">Total Expense (All Users)</span>
                <span className="font-semibold text-red-500">
                  {data?.totalSystemExpense != null
                    ? `-$${data.totalSystemExpense.toLocaleString()}`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-gray-500 text-sm">Net Balance</span>
                <span
                  className={`font-bold text-lg ${
                    (data?.totalSystemIncome ?? 0) - (data?.totalSystemExpense ?? 0) >= 0
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {data != null
                    ? `$${((data.totalSystemIncome ?? 0) - (data.totalSystemExpense ?? 0)).toLocaleString()}`
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Manage Users tabla */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h5 className="text-lg font-semibold text-gray-800">Manage Users</h5>
            <span className="text-sm text-gray-400">{data?.users?.length ?? 0} users total</span>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
            </div>
          ) : data?.users?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <LuUsers className="text-4xl mb-2" />
              <p className="text-sm">No users found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {data?.users?.map((u) => (
                <div
                  key={u._id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  {/* Levo: Avatar + ime + email */}
                  <div className="flex items-center gap-4">
                    {u.profileImageUrl ? (
                      <img
                        src={u.profileImageUrl}
                        alt={u.fullName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <CharAvatar
                        fullName={u.fullName}
                        width="w-10"
                        height="h-10"
                        style="text-sm"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-800">{u.fullName}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>

                  {/* Desno: Role badge + Delete dugme */}
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        u.role === "admin"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {u.role === "admin" ? "👑 Admin" : "User"}
                    </span>

                    {/* Ne prikazuj delete za sebe */}
                    {u._id !== user?._id && (
                      <button
                        onClick={() => handleDeleteUser(u._id, u.fullName)}
                        disabled={deletingId === u._id}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Delete user"
                      >
                        {deletingId === u._id ? (
                          <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                        ) : (
                          <LuTrash2 className="text-base" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;