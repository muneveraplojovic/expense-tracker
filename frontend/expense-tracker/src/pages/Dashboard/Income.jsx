import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import IncomeOverview from "../../components/Income/IncomeOverview";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATH } from "../../utils/apiPath";
import Modal from "../../components/Modal";
import AddIncomeForm from "../../components/Income/AddIncomeForm";
import toast from "react-hot-toast";
import IncomeList from "../../components/Income/IncomeList";
import DeleteAlert from "../../components/DeleteAlert";
import { useUserAuth } from "../../hooks/useUserAuth";
import CurrencySelector from "../../components/Dashboard/CurrencySelector";
import { LuFileText } from "react-icons/lu";
import FinancialReportModal from "../../components/Dashboard/FinancialReportModal";
import FilterTabs from "../../components/Dashboard/FilterTabs";
import { filterTransactions } from "../../utils/helper";

const Income = () => {
  useUserAuth();

  const [incomeData, setIncomeData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddIncomeModal, setOpenAddIncomeModal] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState(null);
  const [showReport, setShowReport] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [timeRange, setTimeRange] = useState("30");

  const fetchIncomeDetails = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_PATH.INCOME.GET_ALL_INCOME}`
      );
      if (response.data) {
        const sortedData = response.data.sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        );
        setIncomeData(sortedData);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIncome = async (income) => {
    const { source, amount, date, icon } = income;
    if (!source.trim()) return toast.error("Source is required.");
    if (!amount || isNaN(amount) || Number(amount) <= 0)
      return toast.error("Amount must be valid.");
    if (!date) return toast.error("Date is required.");

    try {
      if (selectedIncome) {
        await axiosInstance.put(
          API_PATH.INCOME.ADD_INCOME.replace("/add", "/edit") +
            `/${selectedIncome._id}`,
          { source, amount, date, icon }
        );

        // APPLE EMOJI TOAST
        toast.success(
          <div className="flex items-center gap-2">
            <span>Income updated successfully!</span>
            <img
              src="https://em-content.zobj.net/source/apple/391/pencil_270f-fe0f.png"
              alt="Edit"
              className="w-5 h-5"
            />
          </div>
        );
      } else {
        await axiosInstance.post(API_PATH.INCOME.ADD_INCOME, {
          source,
          amount,
          date,
          icon,
        });

        // APPLE EMOJI TOAST
        toast.success(
          <div className="flex items-center gap-2">
            <span>Income added successfully</span>
            <img
              src="https://em-content.zobj.net/source/apple/391/check-mark-button_2705.png"
              alt="Check"
              className="w-5 h-5"
            />
          </div>
        );
      }
      setOpenAddIncomeModal(false);
      setSelectedIncome(null);
      fetchIncomeDetails();
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  const handleEditOpen = (incomeItem) => {
    const createdAt = new Date(incomeItem.createdAt || incomeItem.date);
    const now = new Date();
    const differenceInHours = (now - createdAt) / (1000 * 60 * 60);

    if (differenceInHours > 24) {
      // APPLE EMOJI TOAST (GREŠKA)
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
        { duration: 4000 }
      );
      return;
    }
    setSelectedIncome(incomeItem);
    setOpenAddIncomeModal(true);
  };

  const deleteIncome = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.INCOME.DELETE_INCOME(id));
      setOpenDeleteAlert({ show: false, data: null });

      // APPLE EMOJI TOAST
      toast.success(
        <div className="flex items-center gap-2">
          <span>Income deleted</span>
          <img
            src="https://em-content.zobj.net/source/apple/391/wastebasket_1f5d1-fe0f.png"
            alt="Trash"
            className="w-5 h-5"
          />
        </div>
      );
      fetchIncomeDetails();
    } catch (error) {
      console.error("Error deleting income");
    }
  };

  const handleDownloadIncomeDetails = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATH.INCOME.DOWNLOAD_INCOME,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "income_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error("Failed to download details");
    }
  };

  useEffect(() => {
    fetchIncomeDetails();
    return () => {};
  }, []);

  const uniqueCategories = [
    "All",
    ...new Set(incomeData.map((item) => item.source)),
  ];

  const filteredByCategory =
    categoryFilter === "All"
      ? incomeData
      : incomeData.filter((item) => item.source === categoryFilter);

  const finalFilteredData =
    timeRange === "All"
      ? filteredByCategory
      : filterTransactions(filteredByCategory, timeRange);

  return (
    <DashboardLayout activeMenu="Income">
      <div className="my-5 mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold text-gray-800">Income</h2>
            <button
              onClick={() => setShowReport(true)}
              className="ml-4 flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium text-sm"
            >
              <LuFileText className="text-primary" /> Report
            </button>
          </div>
          <CurrencySelector />
        </div>

        {/* --- TOGGLE BUTTONS SA APPLE SLIKAMA --- */}
        <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex items-center gap-2">
            {uniqueCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`
                            px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2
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
        </div>

        <div className="grid grid-cols-1 gap-6">
          <div className="flex flex-col gap-6">
            <IncomeOverview
              transactions={finalFilteredData}
              onAddIncome={() => {
                setSelectedIncome(null);
                setOpenAddIncomeModal(true);
              }}
            />

            <div className="flex justify-between items-center mt-2">
              <h3 className="text-lg font-medium text-gray-800">
                Transaction History
              </h3>
              <FilterTabs activeTab={timeRange} onTabChange={setTimeRange} />
            </div>

            {/* LISTA I PRAZNO STANJE */}
            {finalFilteredData.length > 0 ? (
              <IncomeList
                transactions={finalFilteredData}
                onDelete={(id) => setOpenDeleteAlert({ show: true, data: id })}
                onEdit={handleEditOpen}
                onDownload={handleDownloadIncomeDetails}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-16 bg-white border border-dashed border-gray-200 rounded-xl">
                <img
                  src="https://em-content.zobj.net/source/apple/391/money-with-wings_1f4b8.png"
                  alt="Empty"
                  className="w-12 h-12 mb-3 opacity-80"
                />
                <h3 className="text-lg font-medium text-gray-800">
                  No income found
                </h3>
                <p className="text-gray-500 text-sm">
                  No transactions for source "{categoryFilter}" in this period.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* MODAL TITLE SA APPLE EMOJIJEM */}
        <Modal
          isOpen={openAddIncomeModal}
          onClose={() => {
            setOpenAddIncomeModal(false);
            setSelectedIncome(null);
          }}
          title={
            <div className="flex items-center gap-2">
              <img
                src={
                  selectedIncome
                    ? "https://em-content.zobj.net/source/apple/391/pencil_270f-fe0f.png"
                    : "https://em-content.zobj.net/source/apple/391/plus_2795.png"
                }
                alt="icon"
                className="w-5 h-5"
              />
              {selectedIncome ? "Edit Income" : "Add Income"}
            </div>
          }
        >
          <AddIncomeForm
            onAddIncome={handleSaveIncome}
            existingIncome={selectedIncome}
          />
        </Modal>

        {/* DELETE MODAL TITLE SA APPLE EMOJIJEM */}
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
              Delete Income
            </div>
          }
        >
          <DeleteAlert
            content="Are you sure?"
            onDelete={() => deleteIncome(openDeleteAlert.data)}
          />
        </Modal>

        <FinancialReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          incomeData={finalFilteredData}
          expenseData={[]}
          onDownload={handleDownloadIncomeDetails}
        />
      </div>
    </DashboardLayout>
  );
};

export default Income;
