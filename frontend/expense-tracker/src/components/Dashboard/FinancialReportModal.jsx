import React, { useEffect, useState } from "react";
import Modal from "../Modal";
import { useCurrency } from "../../context/CurrencyContext";
import { generateReportStats } from "../../utils/helper";
import {
  LuPrinter,
  LuTrendingUp,
  LuTrendingDown,
  LuDownload,
} from "react-icons/lu";
import moment from "moment";

const FinancialReportModal = ({
  isOpen,
  onClose,
  incomeData = [],
  expenseData = [],
  onDownload,
}) => {
  const { formatAmount } = useCurrency();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const data = generateReportStats(incomeData, expenseData);
      setStats(data);
    }
  }, [isOpen, incomeData, expenseData]);

  const handlePrint = () => {
    window.print();
  };

  if (!stats) return null;

  const showIncome = incomeData.length > 0;
  const showExpense = expenseData.length > 0;
  const showBoth = showIncome && showExpense;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Financial Report 📊">
      <div className="print-section p-2">
        {/* Header: na mobilnom stack, na md red */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-gray-200 pb-4 mb-6 gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              Account Statement
            </h2>
            <p className="text-sm text-gray-500">
              Generated on: {moment().format("MMMM Do YYYY, h:mm a")}
            </p>
          </div>
          {showBoth && (
            <div className="sm:text-right">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                Net Balance
              </p>
              <h3
                className={`text-lg sm:text-xl font-bold ${
                  stats.balance >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatAmount(stats.balance)}
              </h3>
            </div>
          )}
        </div>

        {/* Income / Expense kartice — na mobilnom uvek 1 kolona */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {showIncome && (
            <div className="bg-green-50 p-4 rounded-lg border border-green-100">
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1.5 bg-green-200 rounded-full text-green-700">
                  <LuTrendingUp size={14} />
                </div>
                <p className="text-xs text-green-700 font-semibold uppercase">
                  Total Income
                </p>
              </div>
              <p className="text-lg font-bold text-gray-800 break-all">
                {formatAmount(stats.totalIncome)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Top Source:{" "}
                <span className="font-medium text-gray-700">
                  {stats.topIncomeSource}
                </span>
              </p>
            </div>
          )}

          {showExpense && (
            <div className="bg-red-50 p-4 rounded-lg border border-red-100">
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1.5 bg-red-200 rounded-full text-red-700">
                  <LuTrendingDown size={14} />
                </div>
                <p className="text-xs text-red-700 font-semibold uppercase">
                  Total Expense
                </p>
              </div>
              <p className="text-lg font-bold text-gray-800 break-all">
                {formatAmount(stats.totalExpense)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Top Spending:{" "}
                <span className="font-medium text-gray-700">
                  {stats.topExpenseCategory}
                </span>
              </p>
            </div>
          )}
        </div>

        {showBoth && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              📊 Cash Flow Distribution
            </h4>
            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-green-500"
                style={{
                  width: `${
                    (stats.totalIncome /
                      (stats.totalIncome + stats.totalExpense)) *
                    100
                  }%`,
                }}
              ></div>
              <div
                className="h-full bg-red-500"
                style={{
                  width: `${
                    (stats.totalExpense /
                      (stats.totalIncome + stats.totalExpense)) *
                    100
                  }%`,
                }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div> Income
                (
                {(
                  (stats.totalIncome /
                    (stats.totalIncome + stats.totalExpense)) *
                  100
                ).toFixed(0)}
                %)
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div> Expense
                (
                {(
                  (stats.totalExpense /
                    (stats.totalIncome + stats.totalExpense)) *
                  100
                ).toFixed(0)}
                %)
              </span>
            </div>
          </div>
        )}

        {/* Stats footer — na mobilnom 1 kolona ako nema showBoth */}
        <div
          className={`grid gap-4 border-t border-gray-100 pt-4 ${
            showBoth ? "grid-cols-3" : "grid-cols-1"
          }`}
        >
          <div className="text-center">
            <p className="text-xs text-gray-400">Transactions</p>
            <p className="font-semibold text-gray-700">
              {stats.transactionCount}
            </p>
          </div>
          {showBoth && (
            <>
              <div className="text-center border-l border-gray-100">
                <p className="text-xs text-gray-400">Savings Rate</p>
                <p
                  className={`font-semibold ${
                    Number(stats.savingsRate) > 0
                      ? "text-green-600"
                      : "text-gray-700"
                  }`}
                >
                  {stats.savingsRate}%
                </p>
              </div>
              <div className="text-center border-l border-gray-100">
                <p className="text-xs text-gray-400">Status</p>
                <p className="font-semibold text-purple-600 text-xs uppercase mt-0.5 px-2 py-0.5 bg-purple-50 rounded-full inline-block">
                  {stats.balance > 0 ? "Healthy" : "Deficit"}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Akcijska dugmad — na mobilnom puna širina */}
        <div className="mt-8 pt-4 border-t border-gray-200 flex flex-col sm:flex-row justify-end gap-3 no-print">
          {onDownload && (
            <button
              onClick={onDownload}
              className="flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium w-full sm:w-auto"
            >
              <LuDownload /> Download Excel
            </button>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium w-full sm:w-auto"
          >
            <LuPrinter /> Print Report
          </button>
        </div>
      </div>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-section, .print-section * { visibility: visible; }
          .print-section { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
          .fixed { position: static !important; background: none !important; }
        }
      `}</style>
    </Modal>
  );
};

export default FinancialReportModal;
