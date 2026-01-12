import axios from "axios";

const API_URL = "http://localhost:3000";

export async function getStock(token: string) {
  const res = await axios.get(`${API_URL}/transactions/report/daily`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function getReport(
  period: "daily" | "weekly" | "monthly",
  token: string
) {
  const res = await axios.get(`${API_URL}/transactions/report/${period}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function getTransactions(token: string) {
  const res = await axios.get(`${API_URL}/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}
