import React, { useState, useEffect } from "react";
import { LuChevronDown } from "react-icons/lu";
import Input from "../inputs/Input";

const EXPENSE_CATEGORIES = [
  {
    value: "Rent",
    label: "Rent",
    icon: "https://em-content.zobj.net/source/apple/391/house_1f3e0.png",
  },
  {
    value: "Groceries",
    label: "Groceries",
    icon: "https://em-content.zobj.net/source/apple/391/shopping-cart_1f6d2.png",
  },
  {
    value: "Transport",
    label: "Transport",
    icon: "https://em-content.zobj.net/source/apple/391/bus_1f68c.png",
  },
  {
    value: "Health",
    label: "Health",
    icon: "https://em-content.zobj.net/source/apple/391/pill_1f48a.png",
  },
  {
    value: "Shopping",
    label: "Shopping",
    icon: "https://em-content.zobj.net/source/apple/391/shopping-bags_1f6cd.png",
  },
  {
    value: "Bills",
    label: "Bills",
    icon: "https://em-content.zobj.net/source/apple/391/receipt_1f9fe.png",
  },
  {
    value: "Education",
    label: "Education",
    icon: "https://em-content.zobj.net/source/apple/391/graduation-cap_1f393.png",
  },
  {
    value: "Entertainment",
    label: "Entertainment",
    icon: "https://em-content.zobj.net/source/apple/391/clapper-board_1f3ac.png",
  },
  {
    value: "Other",
    label: "Other",
    icon: "https://em-content.zobj.net/source/apple/391/puzzle-piece_1f9e9.png",
  },
];

const AddExpenseForm = ({ onAddExpense, existingExpense }) => {
  const [expense, setExpense] = useState({
    category: "",
    amount: "",
    date: "",
    icon: "",
  });

  const [inputCurrency, setInputCurrency] = useState("RSD");
  const [isOpen, setIsOpen] = useState(false);

  // Kursna lista
  const RATES = { RSD: 1, EUR: 117.2, USD: 108.5 };
  const CURRENCIES = [
    { code: "RSD", flag: "🇷🇸" },
    { code: "EUR", flag: "🇪🇺" },
    { code: "USD", flag: "🇺🇸" },
  ];

  useEffect(() => {
    if (existingExpense) {
      setExpense({
        category: existingExpense.category,
        amount: existingExpense.amount,
        date: existingExpense.date ? existingExpense.date.split("T")[0] : "",
        icon: existingExpense.icon,
      });
      setInputCurrency("RSD");
    }
  }, [existingExpense]);

  const handleChange = (key, value) => setExpense({ ...expense, [key]: value });

  const handleCategorySelect = (category) => {
    setExpense({
      ...expense,
      category: category.value,
      icon: category.icon,
    });
    setIsOpen(false);
  };

  const handleSubmit = () => {
    const originalAmount = parseFloat(expense.amount);
    if (isNaN(originalAmount)) return;

    // Automatska konverzija u RSD
    const convertedAmount = originalAmount * RATES[inputCurrency];

    onAddExpense({
      ...expense,
      amount: convertedAmount,
    });
  };

  return (
    <div>
      <div className="flex flex-col gap-2 mb-4 relative">
        <label className="text-sm text-slate-400">Category</label>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full text-sm text-left bg-transparent border border-gray-300 px-5 py-3 rounded mb-2 outline-none flex items-center justify-between hover:border-gray-400"
        >
          {expense.category ? (
            <span className="flex items-center gap-2">
              <img
                src={expense.icon}
                alt={expense.category}
                className="w-5 h-5 object-contain"
              />
              {
                EXPENSE_CATEGORIES.find((c) => c.value === expense.category)
                  ?.label
              }
            </span>
          ) : (
            <span className="text-gray-400">Select Category</span>
          )}
          <LuChevronDown
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-[80px] left-0 w-full bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
            {EXPENSE_CATEGORIES.map((cat) => (
              <div
                key={cat.value}
                onClick={() => handleCategorySelect(cat)}
                className="flex items-center gap-3 px-5 py-3 cursor-pointer hover:bg-gray-100 transition-colors border-b border-gray-200 last:border-b-0"
              >
                <img
                  src={cat.icon}
                  alt={cat.label}
                  className="w-6 h-6 object-contain"
                />
                <span className="text-sm">{cat.label}</span>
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
              value={expense.amount}
              onChange={({ target }) => handleChange("amount", target.value)}
              placeholder={inputCurrency === "RSD" ? "1200" : "10"}
              type="number"
            />
          </div>

          {/* TOGGLE ZA VALUTU */}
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
        value={expense.date}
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
          {existingExpense ? "Update Expense" : "Add Expense"}
        </button>
      </div>
    </div>
  );
};

export default AddExpenseForm;