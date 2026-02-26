import React from "react";
import { useCurrency } from "../../context/CurrencyContext";

const CurrencySelector = () => {
  const { currency, setCurrency } = useCurrency();

  const currencies = [
    { code: "RSD", flag: "RS" },
    { code: "EUR", flag: "EU" },
    { code: "USD", flag: "US" },
  ];

  return (
    <div className="flex justify-center">
      <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
        {currencies.map((curr) => (
          <button
            key={curr.code}
            onClick={() => setCurrency(curr.code)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all duration-200 ${
              currency === curr.code
                ? "bg-primary text-white shadow-md scale-105"
                : "text-gray-500 hover:bg-gray-200 hover:text-gray-700"
            }`}
          >
            <span className="text-[10px] font-bold opacity-70">
              {curr.flag}
            </span>
            {curr.code}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CurrencySelector;
