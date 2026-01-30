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

// DODAO SAM "existingExpense" U PARAMETRE
const AddExpenseForm = ({ onAddExpense, existingExpense }) => {
  const [expense, setExpense] = useState({
    category: "",
    amount: "",
    date: "",
    icon: "",
  });

  const [isOpen, setIsOpen] = useState(false);

  // OVO JE FALILO: Popunjava formu ako radimo Edit
  useEffect(() => {
    if (existingExpense) {
      setExpense({
        category: existingExpense.category,
        amount: existingExpense.amount,
        date: existingExpense.date ? existingExpense.date.split("T")[0] : "",
        icon: existingExpense.icon,
      });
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

  return (
    <div>
      <div className="flex flex-col gap-2 mb-4 relative">
        <label className="text-sm text-slate-400">Category</label>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full text-sm text-left bg-transparent border-[1.5px] px-5 py-3 rounded mb-2 outline-none border-gray-300 dark:border-gray-700 dark:bg-slate-800 dark:text-white flex items-center justify-between"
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
          <div className="absolute top-[80px] left-0 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
            {EXPENSE_CATEGORIES.map((cat) => (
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

      <Input
        value={expense.amount}
        onChange={({ target }) => handleChange("amount", target.value)}
        label="Amount"
        placeholder="1200"
        type="number"
      />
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
          onClick={() => onAddExpense(expense)}
        >
          {/* MENJAM TEKST DUGMETA ZAVISNO OD TOGA DA LI JE EDIT ILI ADD */}
          {existingExpense ? "Update Expense" : "Add Expense"}
        </button>
      </div>
    </div>
  );
};

export default AddExpenseForm;
