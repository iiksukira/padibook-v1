import axios from "axios";

const API_URL = "http://localhost:3000/transactions";

export async function getTransactions(token: string) {
  const res = await axios.get(API_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function createTransaction(
  type: "buy" | "sell",
  date: string,
  qty_kg: number,
  price_per_kg: number,
  token: string,
  shipping_cost_total?: number,
  distance_km?: number,
) {
  const res = await axios.post(
    API_URL,
    { type, date, qty_kg, price_per_kg, shipping_cost_total, distance_km },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
}

export async function updateTransaction(
  id: number,
  type: "buy" | "sell",
  date: string,
  qty_kg: number,
  price_per_kg: number,
  token: string,
  shipping_cost_total?: number,
  distance_km?: number,
) {
  const res = await axios.put(
    `http://localhost:3000/transactions/${id}`,
    { type, date, qty_kg, price_per_kg, shipping_cost_total, distance_km },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
}

export async function deleteTransaction(id: number, token: string) {
  const res = await axios.delete(`${API_URL}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}
