import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import InfoCard from "../../components/Cards/InfoCard";
import {
  LuHandCoins,
  LuWalletMinimal,
  LuFileText,
  LuX,
  LuMegaphone,
} from "react-icons/lu";
import { IoMdCard } from "react-icons/io";
import RecentTransactions from "../../components/Dashboard/RecentTransactions.jsx";
import { filterTransactions } from "../../utils/helper.js";
import FinanceOverview from "../../components/Dashboard/FinanceOverview.jsx";
import ExpenseTransaction from "../../components/Dashboard/ExpenseTransaction.jsx";
import Last30DaysExpenses from "../../components/Dashboard/Last30DaysExpenses.jsx";
import RecentIncomeWithChart from "../../components/Dashboard/RecentIncomeWithChart.jsx";
import RecentIncome from "../../components/Dashboard/RecentIncome.jsx";
import FilterTabs from "../../components/Dashboard/FilterTabs.jsx";
import CurrencySelector from "../../components/Dashboard/CurrencySelector.jsx";
import { useCurrency } from "../../context/CurrencyContext.jsx";
import FinancialReportModal from "../../components/Dashboard/FinancialReportModal.jsx";
import toast from "react-hot-toast";

const Home = () => {
  useUserAuth();
  const navigate = useNavigate();
  const { formatAmount } = useCurrency();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [expenseDays, setExpenseDays] = useState("30");
  const [incomeDays, setIncomeDays] = useState("30");
  const [showBanner, setShowBanner] = useState(true);

  const fetchDashboardData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_PATH.DASHBOARD.GET_DATA}`,
      );
      if (response.data) setDashboardData(response.data);
    } catch (error) {
      console.log("something went wrong", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCombinedReport = async () => {
    try {
      const response = await axiosInstance.get(
        `${API_PATH.DASHBOARD.GET_DATA}/download`,
        { responseType: "blob" },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "financial_report.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Report downloaded successfully!");
    } catch (error) {
      toast.error("Download feature not available yet");
    }
  };

  useEffect(() => {
    fetchDashboardData();
    return () => {};
  }, []);

  const filteredExpenseData = filterTransactions(
    dashboardData?.last30DaysExpenses?.transaction || [],
    expenseDays,
  );

  const filteredIncomeData = filterTransactions(
    dashboardData?.last60DaysIncome?.transaction || [],
    incomeDays,
  );

  const EmptyState = ({ message, imgUrl }) => (
    <div className="flex flex-col items-center justify-center py-10 px-4 bg-white border border-dashed border-gray-200 rounded-xl text-center">
      <img src={imgUrl} alt="icon" className="w-12 h-12 mb-3 opacity-80" />
      <p className="text-sm font-medium text-gray-500">{message}</p>
    </div>
  );

  return (
    <DashboardLayout activeMenu="Dashboard">
      {/* Announcement baner */}
      {dashboardData?.activeAnnouncement && showBanner && (
        <div className="mx-5 mt-4 flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-800 px-5 py-3 rounded-xl">
          <LuMegaphone className="text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">
              {dashboardData.activeAnnouncement.title}
            </p>
            <p className="text-sm mt-0.5">
              {dashboardData.activeAnnouncement.message}
            </p>
          </div>
          <button
            onClick={() => setShowBanner(false)}
            className="text-amber-400 hover:text-amber-600 flex-shrink-0"
          >
            <LuX />
          </button>
        </div>
      )}

      <div className="my-5 mx-auto">
        {/* ── Header: Report dugme + Currency ── */}
        <div className="flex flex-col items-center gap-3 mb-6 md:flex-row md:justify-between">
          {/* Generate Report - centriran na mobile */}
          <div className="w-full flex justify-center md:justify-start md:w-auto">
            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium text-sm"
            >
              <LuFileText className="text-primary text-lg" />
              Generate Report
            </button>
          </div>
          {/* Currency - centriran na mobile */}
          <div className="w-full flex justify-center md:justify-end md:w-auto">
            <CurrencySelector />
          </div>
        </div>

        {/* Info kartice */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard
            icon={<IoMdCard />}
            label="Total Balance"
            value={formatAmount(dashboardData?.totalBalance || 0)}
            color="bg-primary"
          />
          <InfoCard
            icon={<LuWalletMinimal />}
            label="Total Income"
            value={formatAmount(dashboardData?.totalIncome || 0)}
            color="bg-green-500"
          />
          <InfoCard
            icon={<LuHandCoins />}
            label="Total Expense"
            value={formatAmount(dashboardData?.totalExpenses || 0)}
            color="bg-red-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {dashboardData?.recentTransactions?.length > 0 ? (
            <RecentTransactions
              transactions={dashboardData?.recentTransactions}
            />
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h5 className="text-lg font-medium mb-4">Recent Transactions</h5>
              <EmptyState
                message="No recent activity found"
                imgUrl="https://em-content.zobj.net/source/apple/391/sleeping-face_1f634.png"
              />
            </div>
          )}

          <FinanceOverview
            totalBalance={dashboardData?.totalBalance || 0}
            totalIncome={dashboardData?.totalIncome || 0}
            totalExpense={dashboardData?.totalExpenses || 0}
          />

          {/* Expense Stats — naslov pa FilterTabs ispod */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <h5 className="text-lg font-medium">Expense Stats</h5>
              <FilterTabs
                activeTab={expenseDays}
                onTabChange={setExpenseDays}
              />
            </div>
            {filteredExpenseData.length > 0 ? (
              <Last30DaysExpenses data={filteredExpenseData} />
            ) : (
              <EmptyState
                message="No expense data for this period"
                imgUrl="https://em-content.zobj.net/source/apple/391/chart-decreasing_1f4c9.png"
              />
            )}
          </div>

          <div className="mt-8 md:mt-0">
            <ExpenseTransaction
              transactions={
                dashboardData?.last30DaysExpenses?.transaction || []
              }
              onSeeMore={() => navigate("/expense")}
            />
          </div>

          {/* Income Stats — naslov pa FilterTabs ispod */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <h5 className="text-lg font-medium">Income Stats</h5>
              <FilterTabs activeTab={incomeDays} onTabChange={setIncomeDays} />
            </div>
            {filteredIncomeData.length > 0 ? (
              <RecentIncomeWithChart
                data={filteredIncomeData.slice(0, 4)}
                totalIncome={dashboardData?.totalIncome}
              />
            ) : (
              <EmptyState
                message="No income data for this period"
                imgUrl="https://em-content.zobj.net/source/apple/391/chart-increasing_1f4c8.png"
              />
            )}
          </div>

          {dashboardData?.last60DaysIncome?.transaction?.length > 0 ? (
            <RecentIncome
              transactions={dashboardData?.last60DaysIncome?.transaction || []}
              onSeeMore={() => navigate("/income")}
            />
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h5 className="text-lg font-medium mb-4">Latest Income</h5>
              <EmptyState
                message="No income recorded yet"
                imgUrl="https://em-content.zobj.net/source/apple/391/money-bag_1f4b0.png"
              />
            </div>
          )}
        </div>

        <FinancialReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          incomeData={dashboardData?.last60DaysIncome?.transaction || []}
          expenseData={dashboardData?.last30DaysExpenses?.transaction || []}
          onDownload={handleDownloadCombinedReport}
        />
      </div>
    </DashboardLayout>
  );
};

export default Home;
