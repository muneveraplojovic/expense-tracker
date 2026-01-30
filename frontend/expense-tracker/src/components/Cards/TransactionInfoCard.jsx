import React from "react";
import {
  LuTrash2,
  LuPencil,
  LuTrendingDown,
  LuTrendingUp,
  LuUtensils,
} from "react-icons/lu";
import { useCurrency } from "../../context/CurrencyContext"; // <--- 1. UVOZI CONTEXT

const TransactionInfoCard = ({
  title,
  icon,
  date,
  amount,
  type,
  hideDeleteBtn,
  onDelete,
  onEdit,
}) => {
  // 2. IZVUCI FORMATER
  const { formatAmount } = useCurrency();

  const getAmountStyles = () =>
    type === "income" ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500";

  return (
    <div className="group relative flex items-center gap-4 mt-2 p-3 rounded-lg hover:bg-gray-100/50">
      <div className="w-12 h-12 flex items-center justify-center text-xl text-gray-800 bg-gray-100 rounded-full">
        {icon ? (
          icon.includes("http") ||
          icon.includes("data:") ||
          icon.includes("/") ? (
            <img
              className="w-6 h-6 object-cover rounded-full"
              src={icon}
              alt={title}
            />
          ) : (
            <span className="text-2xl">{icon}</span>
          )
        ) : (
          <LuUtensils />
        )}
      </div>

      <div className="flex-1 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-700 font-medium">{title}</p>
          <p className="text-xs text-gray-500 mt-1">{date}</p>
        </div>

        <div className="flex items-center gap-2">
          {!hideDeleteBtn && (
            <>
              <button
                className="text-gray-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={onEdit}
              >
                <LuPencil size={18} />
              </button>

              <button
                className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={onDelete}
              >
                <LuTrash2 size={18} />
              </button>
            </>
          )}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${getAmountStyles()}`}
          >
            <h6 className="text-xs font-medium">
              {/* 3. KORISTI formatAmount UMESTO HARDCODED SIMBOLA */}
              {type === "income" ? "+" : "-"} {formatAmount(amount)}
            </h6>
            {type === "income" ? <LuTrendingUp /> : <LuTrendingDown />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionInfoCard;
