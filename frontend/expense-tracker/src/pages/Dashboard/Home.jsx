import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import InfoCard from "../../components/Cards/InfoCard";
import { LuHandCoins, LuWalletMinimal, LuFileText } from "react-icons/lu";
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

  const fetchDashboardData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_PATH.DASHBOARD.GET_DATA}`
      );
      if (response.data) setDashboardData(response.data);
    } catch (error) {
      console.log("something went wrong", error);
    } finally {
      setLoading(false);
    }
  };

  // NOVA FUNKCIJA: Download kombinovanog reporta (Income + Expense)
  const handleDownloadCombinedReport = async () => {
    try {
      // Pokušaj da downloaduješ ako imaš backend endpoint
      const response = await axiosInstance.get(
        `${API_PATH.DASHBOARD.GET_DATA}/download`,
        { responseType: "blob" }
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
      // Ako nema backend endpoint, možeš koristiti Income ili Expense download
      toast.error("Download feature not available yet");
      console.error("Download error:", error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    return () => {};
  }, []);

  return (
    <DashboardLayout activeMenu="Dashboard">
      <div className="my-5 mx-auto">
        {/* ZAGLAVLJE */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium text-sm"
            >
              <LuFileText className="text-primary text-lg" />
              Generate Report
            </button>
          </div>

          <div className="self-end">
            <CurrencySelector />
          </div>
        </div>

        {/* KARTICE */}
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
          <RecentTransactions
            transactions={dashboardData?.recentTransactions}
            onSeeMore={() => navigate("/expense")}
          />

          <FinanceOverview
            totalBalance={dashboardData?.totalBalance || 0}
            totalIncome={dashboardData?.totalIncome || 0}
            totalExpense={dashboardData?.totalExpenses || 0}
          />

          {/* EXPENSE SECTION */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h5 className="text-lg font-medium">Expense Stats</h5>
              <FilterTabs
                activeTab={expenseDays}
                onTabChange={setExpenseDays}
              />
            </div>
            <Last30DaysExpenses
              data={filterTransactions(
                dashboardData?.last30DaysExpenses?.transaction || [],
                expenseDays
              )}
            />
          </div>

          <div className="mt-8 md:mt-0">
            <ExpenseTransaction
              transactions={
                dashboardData?.last30DaysExpenses?.transaction || []
              }
              onSeeMore={() => navigate("/expense")}
            />
          </div>

          {/* INCOME SECTION */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h5 className="text-lg font-medium">Income Stats</h5>
              <FilterTabs activeTab={incomeDays} onTabChange={setIncomeDays} />
            </div>
            <RecentIncomeWithChart
              data={filterTransactions(
                dashboardData?.last60DaysIncome?.transaction || [],
                incomeDays
              ).slice(0, 4)}
              totalIncome={dashboardData?.totalIncome}
            />
          </div>

          <RecentIncome
            transactions={dashboardData?.last60DaysIncome?.transaction || []}
            onSeeMore={() => navigate("/income")}
          />
        </div>

        {/* FINANCIAL REPORT MODAL SA DOWNLOAD */}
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
