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
// NOVI IMPORTI
import CurrencySelector from "../../components/Dashboard/CurrencySelector";
import { LuFileText } from "react-icons/lu";
import FinancialReportModal from "../../components/Dashboard/FinancialReportModal";

const Income = () => {
  useUserAuth();

  const [incomeData, setIncomeData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddIncomeModal, setOpenAddIncomeModal] = useState(false);

  // Stanje koje čuva podatak koji želimo da menjamo
  const [selectedIncome, setSelectedIncome] = useState(null);

  // NOVO: Stanje za Report Modal
  const [showReport, setShowReport] = useState(false);

  // Get All Income Details
  const fetchIncomeDetails = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_PATH.INCOME.GET_ALL_INCOME}`
      );
      if (response.data) {
        setIncomeData(response.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Add OR Edit Income (Pametna funkcija)
  const handleSaveIncome = async (income) => {
    const { source, amount, date, icon } = income;

    // Validation
    if (!source.trim()) return toast.error("Source is required.");
    if (!amount || isNaN(amount) || Number(amount) <= 0)
      return toast.error("Amount must be valid.");
    if (!date) return toast.error("Date is required.");

    try {
      if (selectedIncome) {
        // --- LOGIKA ZA EDIT (UPDATE) ---
        await axiosInstance.put(
          API_PATH.INCOME.ADD_INCOME.replace("/add", "/edit") +
            `/${selectedIncome._id}`,
          {
            source,
            amount,
            date,
            icon,
          }
        );
        toast.success("Income updated successfully! ✏️");
      } else {
        // --- LOGIKA ZA DODAVANJE (ADD) ---
        await axiosInstance.post(API_PATH.INCOME.ADD_INCOME, {
          source,
          amount,
          date,
          icon,
        });
        toast.success("Income added successfully ✅");
      }

      setOpenAddIncomeModal(false);
      setSelectedIncome(null); // Resetujemo selektovani income
      fetchIncomeDetails();
    } catch (error) {
      console.error(
        "Error saving Income",
        error.response?.data?.message || error.message
      );
      toast.error("Something went wrong");
    }
  };

  // Funkcija za proveru 24h
  const handleEditOpen = (incomeItem) => {
    const createdAt = new Date(incomeItem.createdAt || incomeItem.date);
    const now = new Date();
    const differenceInHours = (now - createdAt) / (1000 * 60 * 60);

    if (differenceInHours > 24) {
      toast.error(
        "You cannot edit records created more than 24 hours ago! ⏳❌"
      );
      return;
    }

    setSelectedIncome(incomeItem);
    setOpenAddIncomeModal(true);
  };

  // Delete Income
  const deleteIncome = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.INCOME.DELETE_INCOME(id));
      setOpenDeleteAlert({ show: false, data: null });
      toast.success("Income details deleted successfully");
      fetchIncomeDetails();
    } catch (error) {
      console.error("Error deleting income", error);
    }
  };

  // Handle Download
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

  return (
    <DashboardLayout activeMenu="Income">
      <div className="my-5 mx-auto">
        {/* NOVO ZAGLAVLJE SA REPORT */}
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

        <div className="grid grid-cols-1 gap-6">
          <div className="flex flex-col gap-6">
            <IncomeOverview
              transactions={incomeData}
              onAddIncome={() => {
                setSelectedIncome(null); // Resetujemo ako dodajemo novi
                setOpenAddIncomeModal(true);
              }}
            />
            <IncomeList
              transactions={incomeData}
              onDelete={(id) => setOpenDeleteAlert({ show: true, data: id })}
              onEdit={handleEditOpen}
              onDownload={handleDownloadIncomeDetails}
            />
          </div>
        </div>

        <Modal
          isOpen={openAddIncomeModal}
          onClose={() => {
            setOpenAddIncomeModal(false);
            setSelectedIncome(null);
          }}
          title={selectedIncome ? "Edit Income" : "Add Income"}
        >
          {/* Prosledjujemo selectedIncome u formu */}
          <AddIncomeForm
            onAddIncome={handleSaveIncome}
            existingIncome={selectedIncome}
          />
        </Modal>

        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() => setOpenDeleteAlert({ show: false, data: null })}
          title="Delete Income"
        >
          <DeleteAlert
            content="Are you sure you want to delete this Income detail?"
            onDelete={() => deleteIncome(openDeleteAlert.data)}
          />
        </Modal>

        {/* 4. MODAL ZA REPORT */}
        <FinancialReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          incomeData={incomeData}
          expenseData={[]}
          onDownload={handleDownloadIncomeDetails}
        />
      </div>
    </DashboardLayout>
  );
};

export default Income;
