import { useEffect, useMemo, useState } from "react";
import { Card, Row, Col, message, Typography, Divider } from "antd";
import { getTransactions } from "../services/transactionService";
import { useAuth } from "../context/useAuth";
import { formatRupiah, formatNumber } from "../utils/format";
import TransactionChart from "./TransactionChart";
import ProfitTrendChart from "./ProfitTrendChart";
import { usePreference } from "../context/PreferenceContext";
import {
  ShoppingCartOutlined,
  DollarOutlined,
  StockOutlined,
  RiseOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function Dashboard() {
  const { token } = useAuth();
  const { language } = usePreference();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchTransactions() {
    if (!token) return;
    setLoading(true);
    try {
      const data = await getTransactions(token);
      const normalized = (data || []).map((t: any) => ({
        ...t,
        qty_kg: Number(t.qty_kg) || 0,
        price_per_kg: Number(t.price_per_kg) || 0,
        total: Number(t.total ?? t.qty_kg * t.price_per_kg) || 0,
      }));
      setTransactions(normalized);
    } catch (err: any) {
      message.error("Gagal ambil transaksi: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTransactions();
  }, [token]);

  const summary = useMemo(() => {
    let totalBuyRp = 0;
    let totalSellRp = 0;
    let totalBuyKg = 0;
    let totalSellKg = 0;

    for (const t of transactions) {
      if (t.type === "buy") {
        totalBuyRp += t.total;
        totalBuyKg += t.qty_kg;
      } else if (t.type === "sell") {
        totalSellRp += t.total;
        totalSellKg += t.qty_kg;
      }
    }

    const profitLoss = totalSellRp - totalBuyRp;
    const stockKg = totalBuyKg - totalSellKg;

    return {
      totalBuyRp,
      totalSellRp,
      profitLoss,
      stockKg,
      totalBuyKg,
      totalSellKg,
    };
  }, [transactions]);

  const labels = {
    dashboardTitle: language === "en" ? "📊 Dashboard" : "📊 Dasbor",
    dashboardDesc:
      language === "en"
        ? "Business summary of your rice trading"
        : "Ringkasan bisnis jual beli padi Anda",
    totalBuy: language === "en" ? "Total Purchases" : "Total Pembelian",
    totalSell: language === "en" ? "Total Sales" : "Total Penjualan",
    profitLoss: language === "en" ? "Profit / Loss" : "Laba/Rugi",
    stock: language === "en" ? "Current Stock" : "Stok Saat Ini",
    available: language === "en" ? "Available" : "Tersedia",
    transactionChart:
      language === "en" ? "Transaction Chart" : "Grafik Transaksi",
    profitTrend: language === "en" ? "Profit/Loss Trend" : "Tren Laba/Rugi",
  };

  return (
    <div
      className="p-6 min-h-screen"
      style={{
        background: "var(--bg)",
        color: "var(--text)",
        transition: "background var(--transition), color var(--transition)",
      }}
    >
      <Title level={2} style={{ marginBottom: 8 }}>
        {labels.dashboardTitle}
      </Title>
      <Text type="secondary">{labels.dashboardDesc}</Text>

      <Divider />

      {/* Ringkasan */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} md={6}>
          <Card
            bordered={false}
            loading={loading}
            className="app-card card-buy"
            title={
              <>
                <ShoppingCartOutlined /> {labels.totalBuy}
              </>
            }
          >
            <Text strong>{formatRupiah(summary.totalBuyRp)}</Text>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "var(--green-rice)",
              }}
            >
              {formatNumber(summary.totalBuyKg)} kg
            </p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            bordered={false}
            loading={loading}
            className="app-card card-sell"
            title={
              <>
                <DollarOutlined /> {labels.totalSell}
              </>
            }
          >
            <Text strong>{formatRupiah(summary.totalSellRp)}</Text>
            <p style={{ fontSize: 16, fontWeight: 700, color: "var(--gold)" }}>
              {formatNumber(summary.totalSellKg)} kg
            </p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            bordered={false}
            loading={loading}
            className="app-card card-profit"
            title={
              <>
                <RiseOutlined /> {labels.profitLoss}
              </>
            }
          >
            <Text strong>{formatRupiah(summary.profitLoss)}</Text>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "var(--soil-brown)",
              }}
            >
              {summary.profitLoss >= 0
                ? language === "en"
                  ? "Profit"
                  : "Untung"
                : language === "en"
                ? "Loss"
                : "Rugi"}
            </p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            bordered={false}
            loading={loading}
            className="app-card card-stock"
            title={
              <>
                <StockOutlined /> {labels.stock}
              </>
            }
          >
            <Text strong>{formatNumber(summary.stockKg)} kg</Text>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "var(--blue-600)",
              }}
            >
              {labels.available}
            </p>
          </Card>
        </Col>
      </Row>

      <Divider
        orientation={language === "en" ? ("left" as Orientation) : undefined}
      >
        {language === "en" ? "Charts" : "Grafik"}
      </Divider>

      {/* Grafik */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} md={12}>
          <Card className="app-card" title={labels.transactionChart}>
            <TransactionChart transactions={transactions} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className="app-card" title={labels.profitTrend}>
            <ProfitTrendChart transactions={transactions} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
