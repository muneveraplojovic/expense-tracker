// Base URL backend servera
export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Sve API rute
export const API_PATH = {
  AUTH: {
    LOGIN: `${BASE_URL}/api/v1/auth/login`,
    REGISTER: `${BASE_URL}/api/v1/auth/register`,
    GET_USER_INFO: `${BASE_URL}/api/v1/auth/getUser`,
    UPDATE_PROFILE: `${BASE_URL}/api/v1/auth/profile`, // ← DODAJ OVO
  },
  DASHBOARD: {
    GET_DATA: `${BASE_URL}/api/v1/dashboard`,
  },
  INCOME: {
    ADD_INCOME: `${BASE_URL}/api/v1/income/add`,
    GET_ALL_INCOME: `${BASE_URL}/api/v1/income/get`,
    DELETE_INCOME: (incomeId) => `${BASE_URL}/api/v1/income/${incomeId}`,
    DOWNLOAD_INCOME: `${BASE_URL}/api/v1/income/downloadexcel`,
  },
  EXPENSE: {
    ADD_EXPENSE: `${BASE_URL}/api/v1/expense/add`,
    GET_ALL_EXPENSE: `${BASE_URL}/api/v1/expense/get`,
    DELETE_EXPENSE: (expenseId) => `${BASE_URL}/api/v1/expense/${expenseId}`,
    DOWNLOAD_EXPENSE: `${BASE_URL}/api/v1/expense/downloadexcel`,
  },
  IMAGE: {
    UPLOAD_IMAGE: `${BASE_URL}/api/v1/auth/upload-image`,
  },
  ADMIN: {
    GET_DASHBOARD: `${BASE_URL}/api/v1/admin/dashboard`,
    DELETE_USER: (userId) => `${BASE_URL}/api/v1/admin/user/${userId}`,
    BAN_USER: (userId) => `${BASE_URL}/api/v1/admin/ban/${userId}`,
    GET_ANNOUNCEMENTS: `${BASE_URL}/api/v1/admin/announcements`,
    CREATE_ANNOUNCEMENT: `${BASE_URL}/api/v1/admin/announcements`,
    DELETE_ANNOUNCEMENT: (id) => `${BASE_URL}/api/v1/admin/announcements/${id}`,
    TOGGLE_ANNOUNCEMENT: (id) =>
      `${BASE_URL}/api/v1/admin/announcements/${id}/toggle`,
    GET_INBOX: `${BASE_URL}/api/v1/admin/inbox`,
    MARK_MESSAGE_READ: (id) => `${BASE_URL}/api/v1/admin/inbox/${id}/read`,
    DELETE_MESSAGE: (id) => `${BASE_URL}/api/v1/admin/inbox/${id}`,
  },
  CONTACT: {
    SEND_MESSAGE: `${BASE_URL}/api/v1/contact`,
  },
  PARTNER: {
    STATUS: `${BASE_URL}/api/v1/partner/status`,
    SEND_INVITATION: `${BASE_URL}/api/v1/partner/send-invitation`,
    ACCEPT_INVITATION: `${BASE_URL}/api/v1/partner/accept-invitation`,
    UNLINK: `${BASE_URL}/api/v1/partner/unlink`,
  },
};
