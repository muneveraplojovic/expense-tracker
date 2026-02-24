import React from "react";
import {
  LuTrash2,
  LuPencil,
  LuTrendingDown,
  LuTrendingUp,
  LuUtensils,
} from "react-icons/lu";
import { useCurrency } from "../../context/CurrencyContext";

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
  const { formatAmount } = useCurrency();

  const getAmountStyles = () =>
    type === "income" ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500";

  return (
    <div className="group relative flex items-center gap-3 mt-2 p-3 rounded-lg hover:bg-gray-100/50">
      {/* Ikonica */}
      <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-xl text-gray-800 bg-gray-100 rounded-full">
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
            <span className="text-xl">{icon}</span>
          )
        ) : (
          <LuUtensils />
        )}
      </div>

      {/* Naslov + datum */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-700 font-medium truncate">{title}</p>
        <p className="text-xs text-gray-400">{date}</p>
      </div>

      {/* Akcije + iznos */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {!hideDeleteBtn && (
          <>
            <button
              className="text-gray-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer p-1"
              onClick={onEdit}
            >
              <LuPencil size={15} />
            </button>
            <button
              className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer p-1"
              onClick={onDelete}
            >
              <LuTrash2 size={15} />
            </button>
          </>
        )}

        {/* Iznos badge - kompaktan, sve u jedan red */}
        <div
          className={`flex items-center gap-1 px-2 py-1 rounded-md ${getAmountStyles()}`}
        >
          <span className="text-xs font-semibold whitespace-nowrap">
            {type === "income" ? "+" : "-"} {formatAmount(amount)}
          </span>
          {type === "income" ? (
            <LuTrendingUp size={13} />
          ) : (
            <LuTrendingDown size={13} />
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionInfoCard;
