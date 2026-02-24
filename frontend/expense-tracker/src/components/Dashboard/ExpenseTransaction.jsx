import React from "react";
import { LuArrowRight } from "react-icons/lu";
import TransactionInfoCard from "../Cards/TransactionInfoCard";
import moment from "moment";

const ExpenseTransaction = ({ transactions, onSeeMore }) => {
  return (
    <div className="card h-full">
      <div className="flex items-center justify-between">
        <h5 className="text-lg">Expense</h5>

        <button className="card-btn cursor-pointer" onClick={onSeeMore}>
          See All <LuArrowRight className="text-base" />
        </button>
      </div>

      <div className="mt-6">
        {transactions && transactions.length > 0 ? (
          transactions
            .slice(0, 4)
            .map((expense) => (
              <TransactionInfoCard
                key={expense._id}
                title={expense.category}
                icon={expense.icon}
                date={moment(expense.date).format("Do MMM YYYY")}
                amount={expense.amount}
                type="expense"
                hideDeleteBtn
              />
            ))
        ) : (
          <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-gray-200 rounded-xl text-center">
            <img
              src="https://em-content.zobj.net/source/apple/391/money-with-wings_1f4b8.png"
              alt="No expenses"
              className="w-12 h-12 mb-3 opacity-80"
            />
            <p className="text-sm font-medium text-gray-500">
              No expenses recorded yet
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseTransaction;
