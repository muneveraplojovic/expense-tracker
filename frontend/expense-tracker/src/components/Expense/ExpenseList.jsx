import React, { useState } from "react";
import {
  LuDownload,
  LuChevronLeft,
  LuChevronRight,
  LuArrowDown,
  LuArrowUp,
} from "react-icons/lu"; // Dodali smo nove ikonice
import TransactionInfoCard from "../Cards/TransactionInfoCard";
import moment from "moment";

const ExpenseList = ({ transactions, onDelete, onDownload, onEdit }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isViewAll, setIsViewAll] = useState(false); // <--- NOVO STANJE ZA "VIEW ALL"
  const itemsPerPage = 6;

  // Logika: Ako je View All, prikazi sve, inace seci niz za paginaciju
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentTransactions = isViewAll
    ? transactions
    : transactions.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(transactions.length / itemsPerPage);

  const handlePrev = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h5 className="text-lg">All Expense</h5>

        <button className="card-btn" onClick={onDownload}>
          <LuDownload className="text-base" /> Download
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {currentTransactions?.map((expense) => (
          <TransactionInfoCard
            key={expense._id}
            title={expense.category}
            icon={expense.icon}
            date={moment(expense.date).format("Do MMM YYYY")}
            amount={expense.amount}
            type="expense"
            onDelete={() => onDelete(expense._id)}
            onEdit={() => onEdit(expense)}
          />
        ))}
      </div>

      {/* FOOTER: PAGINACIJA I DUGME */}
      {transactions.length > itemsPerPage && (
        <div className="flex items-center justify-between mt-6 border-t pt-4 border-gray-100">
          {/* 1. LEVI PRAZAN PROSTOR (da bi paginacija bila u centru) */}
          <div className="flex-1"></div>

          {/* 2. PAGINACIJA (CENTRIRANA) - Prikazuje se samo ako NIJE View All */}
          <div className="flex-1 flex justify-center">
            {!isViewAll && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-md border border-gray-200 transition-colors ${
                    currentPage === 1
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <LuChevronLeft />
                </button>

                <span className="text-sm text-gray-600 font-medium">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={handleNext}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-md border border-gray-200 transition-colors ${
                    currentPage === totalPages
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <LuChevronRight />
                </button>
              </div>
            )}
          </div>

          {/* 3. VIEW ALL DUGME (DESNO) */}
          <div className="flex-1 flex justify-end">
            <button
              onClick={() => setIsViewAll(!isViewAll)}
              className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
            >
              {isViewAll ? "Show Less" : "View All"}
              {isViewAll ? <LuArrowUp /> : <LuArrowDown />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseList;
