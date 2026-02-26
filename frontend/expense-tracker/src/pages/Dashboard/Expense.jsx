import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useUserAuth } from "../../hooks/useUserAuth";
import { API_PATH } from "../../utils/apiPath";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import ExpenseOverview from "../../components/Expense/ExpenseOverview";
import Modal from "../../components/Modal";
import AddExpenseForm from "../../components/Expense/AddExpenseForm";
import ExpenseList from "../../components/Expense/ExpenseList";
import DeleteAlert from "../../components/DeleteAlert";
import CurrencySelector from "../../components/Dashboard/CurrencySelector";
import { LuFileText } from "react-icons/lu";
import FinancialReportModal from "../../components/Dashboard/FinancialReportModal";
import FilterTabs from "../../components/Dashboard/FilterTabs";
import { filterTransactions } from "../../utils/helper";

const Expense = () => {
  useUserAuth();

  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showReport, setShowReport] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [timeRange, setTimeRange] = useState("30");

  const fetchExpenseDetails = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_PATH.EXPENSE.GET_ALL_EXPENSE}`,
      );
      if (response.data) {
        const sortedData = response.data.sort(
          (a, b) => new Date(b.date) - new Date(a.date),
        );
        setExpenseData(sortedData);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveExpense = async (expense) => {
    const { category, amount, date, icon } = expense;
    if (!category.trim()) {
      toast.error("Category is required.");
      return;
    }
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      toast.error("Amount must be valid.");
      return;
    }
    if (!date) {
      toast.error("Date is required.");
      return;
    }

    try {
      if (selectedExpense) {
        const updateUrl = `${API_PATH.EXPENSE.GET_ALL_EXPENSE.replace(
          "/get",
          "",
        )}/edit/${selectedExpense._id}`;
        await axiosInstance.put(updateUrl, { category, amount, date, icon });

        toast.success(
          <div className="flex items-center gap-2">
            <span>Expense updated successfully!</span>
            <img
              src="https://em-content.zobj.net/source/apple/391/pencil_270f-fe0f.png"
              alt="Edit"
              className="w-5 h-5"
            />
          </div>,
        );
      } else {
        await axiosInstance.post(API_PATH.EXPENSE.ADD_EXPENSE, {
          category,
          amount,
          date,
          icon,
        });

        toast.success(
          <div className="flex items-center gap-2">
            <span>Expense added successfully</span>
            <img
              src="https://em-content.zobj.net/source/apple/391/check-mark-button_2705.png"
              alt="Check"
              className="w-5 h-5"
            />
          </div>,
        );
      }
      setOpenAddExpenseModal(false);
      setSelectedExpense(null);
      fetchExpenseDetails();
    } catch (error) {
      toast.error("Error saving expense");
    }
  };

  const handleEditOpen = (expenseItem) => {
    const createdAt = new Date(expenseItem.createdAt || expenseItem.date);
    const now = new Date();
    const differenceInHours = (now - createdAt) / (1000 * 60 * 60);

    if (differenceInHours > 24) {
      toast.error(
        <div className="flex items-center gap-2">
          <span>Cannot edit records older than 24h!</span>
          <img
            src="https://em-content.zobj.net/source/apple/391/hourglass-not-done_23f3.png"
            alt="Time"
            className="w-5 h-5"
          />
          <img
            src="https://em-content.zobj.net/source/apple/391/cross-mark_274c.png"
            alt="X"
            className="w-4 h-4"
          />
        </div>,
        { duration: 4000 },
      );
      return;
    }
    setSelectedExpense(expenseItem);
    setOpenAddExpenseModal(true);
  };

  const deleteExpense = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.EXPENSE.DELETE_EXPENSE(id));
      setOpenDeleteAlert({ show: false, data: null });

      toast.success(
        <div className="flex items-center gap-2">
          <span>Expense deleted</span>
          <img
            src="https://em-content.zobj.net/source/apple/391/wastebasket_1f5d1-fe0f.png"
            alt="Trash"
            className="w-5 h-5"
          />
        </div>,
      );
      fetchExpenseDetails();
    } catch (error) {
      console.error("Error deleting expense");
    }
  };

  const handleDownloadExpenseDetails = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATH.EXPENSE.DOWNLOAD_EXPENSE,
        { responseType: "blob" },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "expense_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error("Failed to download details");
    }
  };

  useEffect(() => {
    fetchExpenseDetails();
    return () => {};
  }, []);

  const uniqueCategories = [
    "All",
    ...new Set(expenseData.map((item) => item.category)),
  ];

  const filteredByCategory =
    categoryFilter === "All"
      ? expenseData
      : expenseData.filter((item) => item.category === categoryFilter);

  const finalFilteredData =
    timeRange === "All"
      ? filteredByCategory
      : filterTransactions(filteredByCategory, timeRange);

  return (
    <DashboardLayout activeMenu="Expense">
      <div className="my-5 mx-auto">
        {/* Header - naslov + report + currency selector (w-fit, ne puna širina) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold text-gray-800">Expense</h2>
            <button
              onClick={() => setShowReport(true)}
              className="ml-4 flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium text-sm"
            >
              <LuFileText className="text-primary" /> Report
            </button>
          </div>
          {/* w-fit sprečava da se CurrencySelector rasteže preko cele širine */}
          <div className="w-full flex justify-center md:w-auto md:justify-end">
            <CurrencySelector />
          </div>
        </div>

        {/* Category filter pills */}
        <div className="mb-6 flex flex-wrap gap-2 justify-center md:justify-start">
          {uniqueCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2
                ${
                  categoryFilter === cat
                    ? "bg-primary text-white shadow-md shadow-purple-200"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                }
              `}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          <div className="flex flex-col gap-6 items-center md:items-stretch">
            {" "}
            <ExpenseOverview
              transactions={finalFilteredData}
              onExpenseIncome={() => {
                setSelectedExpense(null);
                setOpenAddExpenseModal(true);
              }}
            />
            {/* Transaction History i FilterTabs */}
            <div className="relative flex flex-col md:flex-row items-center justify-center mt-2 mb-6 w-full">
              <h3 className="text-lg font-medium text-gray-800">
                Transaction History
              </h3>
              <div className="md:absolute md:right-0 mt-3 md:mt-0">
                <FilterTabs activeTab={timeRange} onTabChange={setTimeRange} />
              </div>
            </div>
            {finalFilteredData.length > 0 ? (
              <ExpenseList
                transactions={finalFilteredData}
                onDelete={(id) => setOpenDeleteAlert({ show: true, data: id })}
                onEdit={handleEditOpen}
                onDownload={handleDownloadExpenseDetails}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-16 bg-white border border-dashed border-gray-200 rounded-xl">
                <img
                  src="https://em-content.zobj.net/source/apple/391/magnifying-glass-tilted-left_1f50d.png"
                  alt="Search"
                  className="w-12 h-12 mb-3 opacity-80"
                />
                <h3 className="text-lg font-medium text-gray-800">
                  No expenses found
                </h3>
                <p className="text-gray-500 text-sm">
                  No transactions for category "{categoryFilter}" in this
                  period.
                </p>
              </div>
            )}
          </div>
        </div>

        <Modal
          isOpen={openAddExpenseModal}
          onClose={() => {
            setOpenAddExpenseModal(false);
            setSelectedExpense(null);
          }}
          title={
            <div className="flex items-center gap-2">
              <img
                src={
                  selectedExpense
                    ? "https://em-content.zobj.net/source/apple/391/pencil_270f-fe0f.png"
                    : "https://em-content.zobj.net/source/apple/391/plus_2795.png"
                }
                alt="icon"
                className="w-5 h-5"
              />
              {selectedExpense ? "Edit Expense" : "Add Expense"}
            </div>
          }
        >
          <AddExpenseForm
            onAddExpense={handleSaveExpense}
            existingExpense={selectedExpense}
          />
        </Modal>

        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() => setOpenDeleteAlert({ show: false, data: null })}
          title={
            <div className="flex items-center gap-2">
              <img
                src="https://em-content.zobj.net/source/apple/391/wastebasket_1f5d1-fe0f.png"
                alt="Delete"
                className="w-5 h-5"
              />
              Delete Expense
            </div>
          }
        >
          <DeleteAlert
            content="Are you sure?"
            onDelete={() => deleteExpense(openDeleteAlert.data)}
          />
        </Modal>

        <FinancialReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          expenseData={finalFilteredData}
          incomeData={[]}
          onDownload={handleDownloadExpenseDetails}
        />
      </div>
    </DashboardLayout>
  );
};

export default Expense;
