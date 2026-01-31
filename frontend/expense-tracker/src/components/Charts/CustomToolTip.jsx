import React from "react";
import { useCurrency } from "../../context/CurrencyContext"; // <--- 1. UVOZI OVO
const CustomToolTip = ({ active, payload }) => {
  const { formatAmount } = useCurrency();
  if (active && payload && payload.length) {
    return (
      <div className="bg-white shadow-md rounded-lg p-2 border border-gray-300">
        <p className="text-xs font-semibold text-purple-800 mb-1">
          {payload[0].name}
        </p>
        <p className="text-sm text-gray-600">
          Amount:{" "}
          <span className="text-sm font-medium text-gray-900">
            {formatAmount(payload[0].value)}{" "}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default CustomToolTip;
