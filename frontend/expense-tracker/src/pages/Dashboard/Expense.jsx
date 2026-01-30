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
import CurrencySelector from "../../components/Dashboard/CurrencySelector"; // <--- 1. UVOZI OVO

const Expense = () => {
  useUserAuth();

  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState(false);

  // NOVO: Dodato stanje za editovanje
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Get All Expense Details
  const fetchExpenseDetails = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const response = await axiosInstance.get(
        `${API_PATH.EXPENSE.GET_ALL_EXPENSE}`
      );

      if (response.data) {
        setExpenseData(response.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Add OR Edit Expense (Ovo je tvoja stara funkcija, samo unapređena)
  const handleSaveExpense = async (expense) => {
    const { category, amount, date, icon } = expense;

    // Validation
    if (!category.trim()) {
      toast.error("Category is required.");
      return;
    }
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      toast.error("Amount should be a valid number greater than 0.");
      return;
    }
    if (!date) {
      toast.error("Date is required.");
      return; // Dodao sam return da ne nastavi dalje
    }

    try {
      if (selectedExpense) {
        // --- LOGIKA ZA EDIT (UPDATE) ---
        const updateUrl = `${API_PATH.EXPENSE.GET_ALL_EXPENSE.replace(
          "/get",
          ""
        )}/edit/${selectedExpense._id}`;
        await axiosInstance.put(updateUrl, {
          category,
          amount,
          date,
          icon,
        });
        toast.success("Expense updated successfully! ✏️");
      } else {
        // --- LOGIKA ZA DODAVANJE (ADD) - Tvoj stari kod ---
        await axiosInstance.post(API_PATH.EXPENSE.ADD_EXPENSE, {
          category,
          amount,
          date,
          icon,
        });
        toast.success("Expense added successfully");
      }

      setOpenAddExpenseModal(false);
      setSelectedExpense(null); // Resetujemo selekciju
      fetchExpenseDetails();
    } catch (error) {
      console.error(
        "Error saving Expense",
        error.response?.data?.message || error.message
      );
      toast.error("Error saving expense");
    }
  };

  // NOVO: Funkcija za proveru 24h
  const handleEditOpen = (expenseItem) => {
    const createdAt = new Date(expenseItem.createdAt || expenseItem.date);
    const now = new Date();
    const differenceInHours = (now - createdAt) / (1000 * 60 * 60);

    if (differenceInHours > 24) {
      toast.error(
        "You cannot edit records created more than 24 hours ago! ⏳❌"
      );
      return;
    }

    setSelectedExpense(expenseItem);
    setOpenAddExpenseModal(true);
  };

  // Delete Expense
  const deleteExpense = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.EXPENSE.DELETE_EXPENSE(id));

      setOpenDeleteAlert({ show: false, data: null });
      toast.success("expense details deleted successfully");
      fetchExpenseDetails();
    } catch (error) {
      console.error(
        "Error deleting expense",
        error.response?.data?.message || error.message
      );
    }
  };

  // Handle Download Expense Details
  const handleDownloadExpenseDetails = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATH.EXPENSE.DOWNLOAD_EXPENSE,
        { responseType: "blob" }
      );

      // Create a URL for Blob
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "expense_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading expense details", error.message);
      toast.error("failed to download expense details");
    }
  };

  useEffect(() => {
    fetchExpenseDetails();
    return () => {};
  }, []);

  return (
    <DashboardLayout activeMenu="Expense">
      <div className="my-5 mx-auto">
        
        {/* 2. DODAO SAM OVO ZAGLAVLJE SA SELEKTOROM */}
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Expense</h2>
            <CurrencySelector />
        </div>

        {/* Vratio sam tvoj stari GRID raspored */}
        <div className="grid grid-cols-1 gap-6">
          <div className="flex flex-col gap-6">
            <ExpenseOverview
              transactions={expenseData}
              onExpenseIncome={() => {
                setSelectedExpense(null); // Resetujemo ako dodajemo novi
                setOpenAddExpenseModal(true);
              }}
            />
            <ExpenseList
              transactions={expenseData}
              onDelete={(id) => {
                setOpenDeleteAlert({ show: true, data: id });
              }}
              onEdit={handleEditOpen} // <--- PROSLEDJUJEMO NOVU FUNKCIJU
              onDownload={handleDownloadExpenseDetails}
            />
          </div>
        </div>

        <Modal
          isOpen={openAddExpenseModal}
          onClose={() => {
            setOpenAddExpenseModal(false);
            setSelectedExpense(null);
          }}
          title={selectedExpense ? "Edit Expense" : "Add Expense"}
        >
          <AddExpenseForm
            onAddExpense={handleSaveExpense}
            existingExpense={selectedExpense}
          />
        </Modal>

        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() => setOpenDeleteAlert({ show: false, data: null })}
          title="Delete Expense"
        >
          <DeleteAlert
            content="Are you sure you want to delete this Expense detail?"
            onDelete={() => deleteExpense(openDeleteAlert.data)}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Expense;