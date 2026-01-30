import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import InfoCard from "../../components/Cards/InfoCard";
import { LuHandCoins, LuWalletMinimal } from "react-icons/lu";
import { IoMdCard } from "react-icons/io";
import RecentTransactions from "../../components/Dashboard/RecentTransactions.jsx";
import { filterTransactions } from "../../utils/helper.js";
import FinanceOverview from "../../components/Dashboard/FinanceOverview.jsx";
import ExpenseTransaction from "../../components/Dashboard/ExpenseTransaction.jsx";
import Last30DaysExpenses from "../../components/Dashboard/Last30DaysExpenses.jsx";
import RecentIncomeWithChart from "../../components/Dashboard/RecentIncomeWithChart.jsx";
import RecentIncome from "../../components/Dashboard/RecentIncome.jsx";
import FilterTabs from "../../components/Dashboard/FilterTabs.jsx";
import CurrencySelector from "../../components/Dashboard/CurrencySelector.jsx"; // <--- 1. UVOZ SELECTORA
import { useCurrency } from "../../context/CurrencyContext.jsx"; // <--- 2. UVOZ CONTEXTA

const Home = () => {
  useUserAuth();
  const navigate = useNavigate();

  // 3. IZVLACIMO FORMATER IZ CONTEXTA
  const { formatAmount } = useCurrency();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Default je 30 dana
  const [expenseDays, setExpenseDays] = useState("30");
  const [incomeDays, setIncomeDays] = useState("30");

  const fetchDashboardData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_PATH.DASHBOARD.GET_DATA}`
      );
      if (response.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.log("something went wrong", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    return () => {};
  }, []);

  return (
    <DashboardLayout activeMenu="Dashboard">
      <div className="my-5 mx-auto">
        {/* ZAGLAVLJE: Naslov levo, Valuta desno */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          {/* Opciono: Možeš dodati naslov ovde ako želiš */}
          <div className="hidden md:block"></div>

          {/* TOGGLE ZA VALUTE (Desna strana) */}
          <div className="self-end">
            <CurrencySelector />
          </div>
        </div>

        {/* Kartice na vrhu */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard
            icon={<IoMdCard />}
            label="Total Balance"
            // 4. KORISTIMO formatAmount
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
          {/* Recent Transactions List */}
          <RecentTransactions
            transactions={dashboardData?.recentTransactions}
            onSeeMore={() => navigate("/expense")}
          />

          {/* Finance Overview Donut Chart */}
          <FinanceOverview
            totalBalance={dashboardData?.totalBalance || 0}
            totalIncome={dashboardData?.totalIncome || 0}
            totalExpense={dashboardData?.totalExpenses || 0}
          />

          {/* --- EXPENSE SECTION --- */}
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
              onSeeMore={() => {
                navigate("/expense");
              }}
            />
          </div>

          {/* --- INCOME SECTION --- */}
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
      </div>
    </DashboardLayout>
  );
};

export default Home;
