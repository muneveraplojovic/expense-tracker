import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import { useUserAuth } from '../../hooks/useUserAuth'
import { API_PATH } from '../../utils/apiPath'
import toast from 'react-hot-toast'
import axiosInstance from '../../utils/axiosInstance'
import ExpenseOverview from '../../components/Expense/ExpenseOverview'
import Modal from '../../components/Modal'
import AddExpenseForm from '../../components/Expense/AddExpenseForm'
import ExpenseList from '../../components/Expense/ExpenseList'
import DeleteAlert from '../../components/DeleteAlert'

const Expense = () => {
  useUserAuth()

  const [expenseData, setExpenseData] = useState([])
  const [loading, setLoading] = useState(false)
  const [openDeleteAlert, setOpenDeleteAlert] = useState({ show: false, data: null })
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState(false)

  // Get All Expense Details
  const fetchExpenseDetails = async () => {
    if (loading) return;
    setLoading(true)

    try {
      const response = await axiosInstance.get(API_PATH.EXPENSE.GET_ALL_EXPENSE)
      if (response.data) {
        setExpenseData(response.data);
      }
    } catch (error) {
      toast.error("Failed to load expense data")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // Add Expense
  const handleAddExpense = async (expense) => {
    const { category, amount, date, icon } = expense

    if (!category.trim()) return toast.error("Category is required.")
    if (!amount || isNaN(amount) || Number(amount) <= 0)
      return toast.error("Amount must be valid number.")
    if (!date) return toast.error("Date is required.")

    try {
      await axiosInstance.post(API_PATH.EXPENSE.ADD_EXPENSE, {
        category, amount, date, icon
      })
      toast.success("Expense added successfully")
      setOpenAddExpenseModal(false)
      fetchExpenseDetails();
    } catch (error) {
      toast.error("Failed to add expense")
      console.error(error)
    }
  }

  // Delete Expense
  const deleteExpense = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.EXPENSE.DELETE_EXPENSE(id))
      toast.success("Expense deleted successfully")
      setOpenDeleteAlert({ show: false, data: null })
      fetchExpenseDetails()
    } catch (error) {
      toast.error("Failed to delete expense")
      console.error(error)
    }
  }

  // Download Expense
  const handleDownloadExpenseDetails = async () => {
    try {
      const response = await axiosInstance.get(API_PATH.EXPENSE.DOWNLOAD_EXPENSE, { responseType: "blob" })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", "expense_details.xlsx")
      document.body.appendChild(link)
      link.click()
      toast.success("Expense report downloaded")
      link.remove()
    } catch (error) {
      toast.error("Failed to download file")
      console.error(error)
    }
  }

  useEffect(() => {
    fetchExpenseDetails()
  }, [])

  return (
    <DashboardLayout activeMenu="Expense">
      <div className="my-5 mx-auto">
        <div className="grid grid-cols-1 gap-6">
          <ExpenseOverview
            transactions={expenseData}
            onExpenseIncome={() => setOpenAddExpenseModal(true)}
          />
          <ExpenseList
            transactions={expenseData}
            onDelete={(id) => setOpenDeleteAlert({ show: true, data: id })}
            onDownload={handleDownloadExpenseDetails}
          />
        </div>

        <Modal
          isOpen={openAddExpenseModal}
          onClose={() => setOpenAddExpenseModal(false)}
          title="Add Expense">
          <AddExpenseForm onAddExpense={handleAddExpense} />
        </Modal>

        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() => setOpenDeleteAlert({ show: false, data: null })}
          title="Delete Expense">
          <DeleteAlert
            content="Are you sure you want to delete this expense?"
            onDelete={() => deleteExpense(openDeleteAlert.data)}
          />
        </Modal>
      </div>
    </DashboardLayout>
  )
}

export default Expense
