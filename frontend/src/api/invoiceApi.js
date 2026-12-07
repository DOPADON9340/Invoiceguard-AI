
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000",
  timeout: 120000,
});

export const uploadInvoice = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/invoices/extract",
    formData
  );

  return response.data;
};

export const getInvoices = async () => {
  const response = await api.get("/api/invoices");
  return response.data;
};

export const getInvoice = async (id) => {
  const response = await api.get(
    `/api/invoices/${id}`
  );

  return response.data;
};

export const updateInvoice = async (
  id,
  invoice,
  reason
) => {
  const response = await api.put(
    `/api/invoices/${id}`,
    {
      invoice,
      correction_reason: reason,
    }
  );

  return response.data;
};

export const approveInvoice = async (id) => {
  const response = await api.post(
    `/api/invoices/${id}/approve`,
    {
      confirmed: true,
    }
  );

  return response.data;
};

export const flagInvoice = async (id, reason) => {
  const response = await api.post(
    `/api/invoices/${id}/flag`,
    { reason }
  );

  return response.data;
};

export const getAuditHistory = async (id) => {
  const response = await api.get(
    `/api/invoices/${id}/audit`
  );

  return response.data;
};

export default api;
