import React, { useEffect, useState } from "react";
import CustomPieChart from "../Charts/CustomPieChart";
import { useCurrency } from "../../context/CurrencyContext"; // <--- 1. UVOZI OVO

const COLORS = ["#875cf5", "#22C55E", "#FF6900", "#4f39f6", "#29c9f6"];

const RecentIncomeWithChart = ({ data, totalIncome }) => {
  // 2. IZVUCI FORMATER
  const { formatAmount } = useCurrency();

  const [chartData, setChartData] = useState([]);

  const prepareChartData = () => {
    const dataArr = data.map((item) => ({
      name: item?.source,
      amount: item?.amount,
    }));

    setChartData(dataArr);
  };

  useEffect(() => {
    prepareChartData();
    return () => {};
  }, [data]);

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h5 className="text-lg">Last 60 Days Income</h5>
      </div>

      <CustomPieChart
        data={chartData}
        label="Total Income"
        // 3. OVDE JE BILA GREŠKA! SADA KORISTIMO FORMATER
        totalAmount={formatAmount(totalIncome || 0)}
        showTextAnchor
        colors={COLORS}
      />
    </div>
  );
};

export default RecentIncomeWithChart;
