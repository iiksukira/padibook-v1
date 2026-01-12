import axios from "axios";

const API_URL = "http://localhost:3000/transactions/stock";

export async function getStockTrend(token: string) {
  const res = await axios.get(API_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
  // backend harus return data stok harian: [{date, qty_in, qty_out, balance}]
}
