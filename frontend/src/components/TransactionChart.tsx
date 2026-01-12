import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatRupiah } from "../utils/format";

export default function TransactionChart({
  transactions,
}: {
  transactions: any[];
}) {
  const dailyData = useMemo(() => {
    const map: Record<string, { date: string; buy: number; sell: number }> = {};

    for (const t of transactions) {
      const date = t.date;
      if (!map[date]) map[date] = { date, buy: 0, sell: 0 };
      if (t.type === "buy") map[date].buy += t.total;
      if (t.type === "sell") map[date].sell += t.total;
    }

    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [transactions]);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart
        data={dailyData}
        margin={{ top: 16, right: 24, left: 0, bottom: 8 }}
      >
        {/* Grid background */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />

        {/* Axis */}
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12, fontFamily: "var(--font-family)" }}
        />
        <YAxis
          tick={{ fontSize: 12, fontFamily: "var(--font-family)" }}
          tickFormatter={(val) => formatRupiah(val)}
        />

        {/* Tooltip custom */}
        <Tooltip
          formatter={(value: number, name: string) => [
            formatRupiah(value),
            name === "buy" ? "Pembelian" : "Penjualan",
          ]}
          contentStyle={{
            backgroundColor: "var(--surface)",
            borderRadius: 8,
            boxShadow: "var(--shadow-soft)",
            fontSize: 12,
          }}
        />

        {/* Legend */}
        <Legend
          wrapperStyle={{ fontSize: 12, fontFamily: "var(--font-family)" }}
        />

        {/* Bars dengan warna theme */}
        <Bar dataKey="buy" fill="var(--green-rice)" name="Pembelian" />
        <Bar dataKey="sell" fill="var(--gold)" name="Penjualan" />
      </BarChart>
    </ResponsiveContainer>
  );
}
