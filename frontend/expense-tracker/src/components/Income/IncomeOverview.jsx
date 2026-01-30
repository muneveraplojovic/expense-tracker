import React, { useEffect, useState } from "react";
import { prepareIncomeBarChartData } from "../../utils/helper";
import { LuPlus } from "react-icons/lu";
import CustomBarChart from "../Charts/CustomBarChart";
import { useCurrency } from "../../context/CurrencyContext"; // <--- OBAVEZNO OVO

const IncomeOverview = ({ transactions, onAddIncome }) => {
  // 1. Uvozimo formater za valute
  const { formatAmount } = useCurrency();
  const [chartData, setChartData] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);

  useEffect(() => {
    // 2. Pripremamo podatke za grafik
    const result = prepareIncomeBarChartData(transactions);
    setChartData(result);

    // 3. Računamo UKUPAN iznos (Sabiramo sve)
    const total = transactions.reduce(
      (acc, curr) => acc + Number(curr.amount),
      0
    );
    setTotalIncome(total);
  }, [transactions]);

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div className="">
          <h5 className="text-lg font-medium text-gray-600">Total Income</h5>
          {/* 4. OVDE PRIKAZUJEMO IZNOS SA PRAVOM VALUTOM */}
          <h3 className="text-3xl font-bold text-gray-800 mt-1">
            {formatAmount(totalIncome)}
          </h3>
        </div>

        <button className="add-btn" onClick={onAddIncome}>
          <LuPlus className="text-lg" />
          Add Income
        </button>
      </div>

      <div className="mt-10">
        <CustomBarChart data={chartData} dataKey={"source"} />
      </div>
    </div>
  );
};

export default IncomeOverview;
