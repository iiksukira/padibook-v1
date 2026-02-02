import { useEffect, useState } from "react";
import { Select, Card, Row, Col, Button, message } from "antd";
import {
  FilePdfOutlined,
  FileExcelOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  RiseOutlined,
  StockOutlined,
} from "@ant-design/icons";
import { useAuth } from "../context/useAuth";
import axios from "axios";
import { formatRupiah, formatNumber } from "../utils/format";
import { usePreference } from "../context/PreferenceContext";

export default function Report() {
  const { token } = useAuth();
  const { language } = usePreference();

  const [period, setPeriod] = useState("daily");
  const [report, setReport] = useState<{
    total_buy?: number;
    total_sell?: number;
    profit_loss?: number;
    total_buy_kg?: number;
    total_sell_kg?: number;
    stock_kg?: number;
  }>({});

  const L = {
    title: language === "en" ? "📑 Transaction Report" : "📑 Laporan Transaksi",
    period: {
      daily: language === "en" ? "Daily" : "Harian",
      weekly: language === "en" ? "Weekly" : "Mingguan",
      monthly: language === "en" ? "Monthly" : "Bulanan",
    },
    fetchError:
      language === "en" ? "Failed to fetch report: " : "Gagal ambil laporan: ",
    totalBuy: language === "en" ? "Total Purchases" : "Total Pembelian",
    totalSell: language === "en" ? "Total Sales" : "Total Penjualan",
    profitLoss: language === "en" ? "Profit / Loss" : "Laba/Rugi",
    stock: language === "en" ? "Current Stock" : "Stok Saat Ini",
    available: language === "en" ? "Available" : "Tersedia",
    exportPdf: language === "en" ? "Download PDF" : "Unduh PDF",
    exportExcel: language === "en" ? "Download Excel" : "Unduh Excel",
  };

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      try {
        const res = await axios.get(`http://localhost:3000/reports/${period}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) setReport(res.data);
      } catch (err: any) {
        if (active)
          message.error(
            L.fetchError + (err?.response?.data?.message || err.message)
          );
      }
    })();
    return () => {
      active = false;
    };
  }, [token, period, language]);

  const handleExport = async (format: "pdf" | "excel") => {
    try {
      const res = await axios.get(
        `http://localhost:3000/reports/${period}/${format}`,
        { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" }
      );
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `report-${period}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      message.error("Gagal export laporan: " + (err?.message || ""));
    }
  };

  const totalBuyRp = report?.total_buy ?? 0;
  const totalSellRp = report?.total_sell ?? 0;
  const profitLoss = report?.profit_loss ?? 0;
  const totalBuyKg = report?.total_buy_kg ?? 0;
  const totalSellKg = report?.total_sell_kg ?? 0;
  const stockKg = report?.stock_kg ?? totalBuyKg - totalSellKg;

  return (
    <div
      className="p-6 min-h-screen"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      {/* Pilih Periode */}
      <Select
        value={period}
        onChange={setPeriod}
        style={{ width: 200, marginBottom: 24 }}
      >
        <Select.Option value="daily">{L.period.daily}</Select.Option>
        <Select.Option value="weekly">{L.period.weekly}</Select.Option>
        <Select.Option value="monthly">{L.period.monthly}</Select.Option>
      </Select>

      {/* Ringkasan */}
      <Row gutter={16} className="mb-6">
        <Col xs={24} sm={12} md={6}>
          <Card
            title={
              <>
                <ShoppingCartOutlined /> {L.totalBuy}
              </>
            }
            className="app-card card-buy"
          >
            <p style={{ fontWeight: 700 }}>{formatRupiah(totalBuyRp)}</p>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "var(--green-rice)",
              }}
            >
              {formatNumber(totalBuyKg)} kg
            </p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            title={
              <>
                <DollarOutlined /> {L.totalSell}
              </>
            }
            className="app-card card-sell"
          >
            <p style={{ fontWeight: 700 }}>{formatRupiah(totalSellRp)}</p>
            <p style={{ fontSize: 16, fontWeight: 700, color: "var(--gold)" }}>
              {formatNumber(totalSellKg)} kg
            </p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            title={
              <>
                <RiseOutlined /> {L.profitLoss}
              </>
            }
            className="app-card card-profit"
          >
            <p
              style={{
                color: profitLoss >= 0 ? "var(--success)" : "var(--danger)",
                fontWeight: 700,
              }}
            >
              {formatRupiah(profitLoss)}
            </p>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "var(--soil-brown)",
              }}
            >
              {profitLoss >= 0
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
            title={
              <>
                <StockOutlined /> {L.stock}
              </>
            }
            className="app-card card-stock"
          >
            <p style={{ fontWeight: 700 }}>{formatNumber(stockKg)} kg</p>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "var(--blue-600)",
              }}
            >
              {L.available}
            </p>
          </Card>
        </Col>
      </Row>

      {/* Tombol Export */}
      <div>
        <Button
          className="btn-primary"
          icon={<FilePdfOutlined />}
          onClick={() => handleExport("pdf")}
        >
          {L.exportPdf}
        </Button>
        <Button
          className="btn-primary ml-2"
          icon={<FileExcelOutlined />}
          onClick={() => handleExport("excel")}
        >
          {L.exportExcel}
        </Button>
      </div>
    </div>
  );
}
