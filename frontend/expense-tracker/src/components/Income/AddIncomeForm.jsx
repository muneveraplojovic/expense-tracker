import React, { useState, useEffect } from "react";
import { LuChevronDown } from "react-icons/lu";
import Input from "../inputs/Input";

const INCOME_CATEGORIES = [
  {
    value: "Salary",
    label: "Salary",
    icon: "https://em-content.zobj.net/source/apple/391/money-bag_1f4b0.png",
  },
  {
    value: "Freelance",
    label: "Freelance",
    icon: "https://em-content.zobj.net/source/apple/391/laptop_1f4bb.png",
  },
  {
    value: "Investments",
    label: "Investments",
    icon: "https://em-content.zobj.net/source/apple/391/chart-increasing_1f4c8.png",
  },
  {
    value: "Gift",
    label: "Gift",
    icon: "https://em-content.zobj.net/source/apple/391/wrapped-gift_1f381.png",
  },
  {
    value: "Other",
    label: "Other",
    icon: "https://em-content.zobj.net/source/apple/391/dollar-banknote_1f4b5.png",
  },
];

const AddIncomeForm = ({ onAddIncome, existingIncome }) => {
  const [income, setIncome] = useState({
    source: "",
    amount: "",
    date: "",
    icon: "",
  });

  const [inputCurrency, setInputCurrency] = useState("RSD");
  const [isOpen, setIsOpen] = useState(false);

  const RATES = { RSD: 1, EUR: 117.2, USD: 108.5 };
  const CURRENCIES = [
    { code: "RSD", flag: "🇷🇸" },
    { code: "EUR", flag: "🇪🇺" },
    { code: "USD", flag: "🇺🇸" },
  ];

  useEffect(() => {
    if (existingIncome) {
      setIncome({
        source: existingIncome.source,
        amount: existingIncome.amount,
        date: existingIncome.date ? existingIncome.date.split("T")[0] : "",
        icon: existingIncome.icon,
      });
      setInputCurrency("RSD");
    }
  }, [existingIncome]);

  const handleChange = (key, value) => setIncome({ ...income, [key]: value });

  const handleCategorySelect = (category) => {
    setIncome({
      ...income,
      source: category.value,
      icon: category.icon,
    });
    setIsOpen(false);
  };

  const handleSubmit = () => {
    const originalAmount = parseFloat(income.amount);
    if (isNaN(originalAmount)) return;

    const convertedAmount = originalAmount * RATES[inputCurrency];

    onAddIncome({
      ...income,
      amount: convertedAmount,
    });
  };

  return (
    <div>
      <div className="flex flex-col gap-2 mb-4 relative">
        <label className="text-sm text-slate-400">Income Source</label>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full text-sm text-left bg-transparent border-[1.5px] px-5 py-3 rounded mb-2 outline-none border-gray-300 dark:border-gray-700 dark:bg-slate-800 dark:text-white flex items-center justify-between"
        >
          {income.source ? (
            <span className="flex items-center gap-2">
              <img
                src={income.icon}
                alt={income.source}
                className="w-5 h-5 object-contain"
              />
              {INCOME_CATEGORIES.find((c) => c.value === income.source)
                ?.label || income.source}
            </span>
          ) : (
            <span className="text-gray-400">Select Income Source</span>
          )}
          <LuChevronDown
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-[80px] left-0 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
            {INCOME_CATEGORIES.map((cat) => (
              <div
                key={cat.value}
                onClick={() => handleCategorySelect(cat)}
                className="flex items-center gap-3 px-5 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
              >
                <img
                  src={cat.icon}
                  alt={cat.label}
                  className="w-6 h-6 object-contain"
                />
                <span className="text-sm dark:text-white">{cat.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* INPUT + TOGGLE ZA VALUTU */}
      <div className="flex flex-col gap-2 mb-4">
        <label className="text-sm text-slate-400">Amount & Currency</label>
        <div className="flex gap-3 items-start">
          <div className="flex-1">
            <Input
              value={income.amount}
              onChange={({ target }) => handleChange("amount", target.value)}
              placeholder={inputCurrency === "RSD" ? "2000" : "20"}
              type="number"
            />
          </div>

          {/* TOGGLE UI */}
          <div className="flex bg-gray-100 rounded-lg p-1 h-[45px] items-center">
            {CURRENCIES.map((curr) => (
              <button
                key={curr.code}
                type="button"
                onClick={() => setInputCurrency(curr.code)}
                className={`
                            px-3 py-1.5 text-xs font-bold rounded-md transition-all duration-200 h-full flex items-center gap-1
                            ${
                              inputCurrency === curr.code
                                ? "bg-primary text-white shadow-md"
                                : "text-gray-500 hover:bg-gray-200 hover:text-gray-700"
                            }
                        `}
              >
                <span>{curr.flag}</span>
                {curr.code}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Input
        value={income.date}
        onChange={({ target }) => handleChange("date", target.value)}
        label="Date"
        placeholder=""
        type="date"
      />

      <div className="flex justify-end mt-6">
        <button
          type="button"
          className="add-btn add-btn-fill"
          onClick={handleSubmit}
        >
          {existingIncome ? "Update Income" : "Add Income"}
        </button>
      </div>
    </div>
  );
};

export default AddIncomeForm;
