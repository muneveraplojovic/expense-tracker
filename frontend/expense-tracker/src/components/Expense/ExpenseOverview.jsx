import React, { useEffect, useState } from "react";
import { prepareExpenseLineChartData } from "../../utils/helper";
import { LuPlus } from "react-icons/lu";
import CustomLineChart from "../Charts/CustomLineChart";
import { useCurrency } from "../../context/CurrencyContext"; // <--- OBAVEZNO OVO

const ExpenseOverview = ({ transactions, onExpenseIncome }) => {
  // 1. Uvozimo formater
  const { formatAmount } = useCurrency();
  const [chartData, setChartData] = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);

  useEffect(() => {
    // 2. Pripremamo grafik
    const result = prepareExpenseLineChartData(transactions);
    setChartData(result);

    // 3. Računamo UKUPAN trošak
    const total = transactions.reduce(
      (acc, curr) => acc + Number(curr.amount),
      0
    );
    setTotalExpense(total);
  }, [transactions]);

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div className="">
          <h5 className="text-lg font-medium text-gray-600">Total Expense</h5>
          {/* 4. OVDE PRIKAZUJEMO IZNOS SA PRAVOM VALUTOM */}
          <h3 className="text-3xl font-bold text-gray-800 mt-1">
            {formatAmount(totalExpense)}
          </h3>
        </div>

        <button className="add-btn" onClick={onExpenseIncome}>
          <LuPlus className="text-lg" />
          Add Expense
        </button>
      </div>

      <div className="mt-10">
        <CustomLineChart data={chartData} />
      </div>
    </div>
  );
};

export default ExpenseOverview;
