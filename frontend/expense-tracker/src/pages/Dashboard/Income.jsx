import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import IncomeOverview from '../../components/Income/IncomeOverview'
import axiosInstance from '../../utils/axiosInstance'
import { API_PATH } from '../../utils/apiPath'
import Modal from '../../components/Modal'
import AddIncomeForm from '../../components/Income/AddIncomeForm'
import toast from "react-hot-toast"
import IncomeList from '../../components/Income/IncomeList'
import DeleteAlert from '../../components/DeleteAlert'
import { useUserAuth } from '../../hooks/useUserAuth'

const Income = () => {
  useUserAuth()

  const [incomeData, setIncomeData] = useState([])
  const [loading, setLoading] = useState(false)
  const [openDeleteAlert, setOpenDeleteAlert] = useState({ show: false, data: null })
  const [openAddIncomeModal, setOpenAddIncomeModal] = useState(false)

  // Fetch Income Data
  const fetchIncomeDetails = async () => {
    if (loading) return;
    setLoading(true)

    try {
      const response = await axiosInstance.get(API_PATH.INCOME.GET_ALL_INCOME)
      if (response.data) setIncomeData(response.data)
    } catch (error) {
      toast.error("Failed to load income data")
    } finally {
      setLoading(false)
    }
  }

  // Add Income
  const handleAddIncome = async (income) => {
    const { source, amount, date, icon } = income

    if (!source.trim()) return toast.error("Source is required.")
    if (!amount || isNaN(amount) || Number(amount) <= 0)
      return toast.error("Amount must be valid number.")
    if (!date) return toast.error("Date is required.")

    try {
      await axiosInstance.post(API_PATH.INCOME.ADD_INCOME, {
        source, amount, date, icon
      })
      toast.success("Income added successfully")
      setOpenAddIncomeModal(false)
      fetchIncomeDetails()
    } catch (error) {
      toast.error("Failed to add income")
    }
  }

  // Delete Income
  const deleteIncome = async (id) => {
    try {
      await axiosInstance.delete(API_PATH.INCOME.DELETE_INCOME(id))
      toast.success("Income deleted successfully")
      setOpenDeleteAlert({ show: false, data: null })
      fetchIncomeDetails()
    } catch (error) {
      toast.error("Failed to delete income")
    }
  }

  // Download Income File
  const handleDownloadIncomeDetails = async () => {
    try {
      const response = await axiosInstance.get(API_PATH.INCOME.DOWNLOAD_INCOME, { responseType: "blob" })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", "income_details.xlsx")
      document.body.appendChild(link)
      link.click()
      toast.success("Income report downloaded")
      link.remove()
    } catch (error) {
      toast.error("Failed to download file")
    }
  }

  useEffect(() => {
    fetchIncomeDetails()
  }, [])

  return (
    <DashboardLayout activeMenu="Income">
      <div className='my-5 mx-auto'>
        <div className='grid grid-cols-1 gap-6'>
          <IncomeOverview
            transactions={incomeData}
            onAddIncome={() => setOpenAddIncomeModal(true)}
          />
          <IncomeList
            transactions={incomeData}
            onDelete={(id) => setOpenDeleteAlert({ show: true, data: id })}
            onDownload={handleDownloadIncomeDetails}
          />
        </div>

        <Modal
          isOpen={openAddIncomeModal}
          onClose={() => setOpenAddIncomeModal(false)}
          title="Add Income"
        >
          <AddIncomeForm onAddIncome={handleAddIncome} />
        </Modal>

        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() => setOpenDeleteAlert({ show: false, data: null })}
          title="Delete Income"
        >
          <DeleteAlert
            content="Are you sure you want to delete this income?"
            onDelete={() => deleteIncome(openDeleteAlert.data)}
          />
        </Modal>
      </div>
    </DashboardLayout>
  )
}

export default Income
