import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatRupiah } from "../utils/format";

export default function ProfitTrendChart({
  transactions,
}: {
  transactions: any[];
}) {
  const trendData = useMemo(() => {
    const map: Record<string, { date: string; profit: number }> = {};

    for (const t of transactions) {
      const date = t.date;
      if (!map[date]) map[date] = { date, profit: 0 };
      map[date].profit += t.type === "sell" ? t.total : -t.total;
    }

    const sorted = Object.values(map).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    // Akumulasi profit/loss
    let acc = 0;
    return sorted.map((d) => {
      acc += d.profit;
      return { date: d.date, profit: acc };
    });
  }, [transactions]);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart
        data={trendData}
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
          formatter={(value: number) => formatRupiah(value)}
          labelStyle={{ fontWeight: 600 }}
          contentStyle={{
            backgroundColor: "var(--surface)",
            borderRadius: 8,
            boxShadow: "var(--shadow-soft)",
            fontSize: 12,
          }}
        />

        {/* Line dengan warna theme */}
        <Line
          type="monotone"
          dataKey="profit"
          stroke="var(--green-rice)"
          strokeWidth={2}
          dot={{ r: 3, stroke: "var(--soil-brown)", strokeWidth: 1 }}
          activeDot={{ r: 5, fill: "var(--soil-brown)" }}
          name="Laba/Rugi"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
