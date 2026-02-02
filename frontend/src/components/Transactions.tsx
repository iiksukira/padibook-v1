import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Modal,
  InputNumber,
} from "antd";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../services/transactionService";
import { useAuth } from "../context/useAuth";
import dayjs from "dayjs";
import { formatRupiah, formatNumber } from "../utils/format";
import { usePreference } from "../context/PreferenceContext";

interface TransactionsProps {
  mode?: "crud" | "table";
}

export default function Transactions({ mode = "crud" }: TransactionsProps) {
  const { token } = useAuth();
  const { language, theme, shippingRatePerKm } = usePreference();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [editing, setEditing] = useState<any | null>(null);

  const L = {
    title: language === "en" ? "📊 Transactions" : "📊 Transaksi",
    fetchError:
      language === "en"
        ? "Failed to fetch transactions: "
        : "Gagal ambil transaksi: ",
    addSuccess:
      language === "en"
        ? "Transaction added!"
        : "Transaksi berhasil ditambahkan!",
    addError:
      language === "en"
        ? "Failed to add transaction: "
        : "Gagal tambah transaksi: ",
    updateSuccess:
      language === "en"
        ? "Transaction updated!"
        : "Transaksi berhasil diupdate!",
    updateError:
      language === "en"
        ? "Failed to update transaction: "
        : "Gagal update transaksi: ",
    deleteConfirmTitle:
      language === "en" ? "Delete Transaction" : "Hapus Transaksi",
    deleteConfirmContent:
      language === "en"
        ? "Are you sure you want to delete this transaction?"
        : "Yakin ingin menghapus transaksi ini?",
    deleteOk: language === "en" ? "Yes" : "Ya",
    deleteCancel: language === "en" ? "Cancel" : "Batal",
    deleteSuccess:
      language === "en" ? "Transaction deleted" : "Transaksi dihapus",
    deleteError:
      language === "en"
        ? "Failed to delete transaction: "
        : "Gagal hapus transaksi: ",
    addButton: language === "en" ? "Add Transaction" : "Tambah Transaksi",
    saveChanges: language === "en" ? "Save Changes" : "Simpan Perubahan",
    cancel: language === "en" ? "Cancel" : "Batal",
    labels: {
      type: language === "en" ? "Transaction Type" : "Jenis Transaksi",
      date: language === "en" ? "Date" : "Tanggal",
      qty: language === "en" ? "Qty (kg)" : "Qty (kg)",
      price: language === "en" ? "Price per kg" : "Harga per kg",
      shippingCost: language === "en" ? "Shipping Cost" : "Biaya Kirim",
      distance: language === "en" ? "Distance (km)" : "Jarak (km)",
      editTitle: language === "en" ? "Edit Transaction" : "Edit Transaksi",
      actions: language === "en" ? "Actions" : "Aksi",
      buy: language === "en" ? "Buy" : "Beli",
      sell: language === "en" ? "Sell" : "Jual",
    },
  };

  async function fetchTransactions() {
    if (!token) return;
    setLoading(true);
    try {
      const data = await getTransactions(token);
      const normalized = (data || []).map((t: any) => ({
        ...t,
        qty_kg: Number(t.qty_kg) || 0,
        price_per_kg: Number(t.price_per_kg) || 0,
        shipping_cost_total:
          Number(t.shipping_cost_total ?? t.shipping_cost) || 0,
        distance_km: Number(t.distance_km) || 0,
        shipping_cost_per_km:
          Number(t.distance_km) > 0
            ? (Number(t.shipping_cost_total ?? t.shipping_cost) || 0) /
              Number(t.distance_km)
            : null,
        total: Number(t.total ?? t.qty_kg * t.price_per_kg) || 0,
      }));
      setTransactions(normalized);
    } catch (err: any) {
      message.error(L.fetchError + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(values: any) {
    try {
      await createTransaction(
        values.type,
        values.date.format("YYYY-MM-DD"),
        Number(values.qty_kg),
        Number(values.price_per_kg),
        token!,
        values.shipping_cost_total
          ? Number(values.shipping_cost_total)
          : undefined,
        values.distance_km ? Number(values.distance_km) : undefined,
      );
      message.success(L.addSuccess);
      form.resetFields();
      fetchTransactions();
    } catch (err: any) {
      message.error(L.addError + err.message);
    }
  }

  async function handleUpdate(values: any) {
    try {
      await updateTransaction(
        editing.id,
        values.type,
        values.date.format("YYYY-MM-DD"),
        Number(values.qty_kg),
        Number(values.price_per_kg),
        token!,
        values.shipping_cost_total
          ? Number(values.shipping_cost_total)
          : undefined,
        values.distance_km ? Number(values.distance_km) : undefined,
      );
      message.success(L.updateSuccess);
      setEditing(null);
      fetchTransactions();
    } catch (err: any) {
      message.error(L.updateError + err.message);
    }
  }

  async function handleDelete(id: number) {
    Modal.confirm({
      title: L.deleteConfirmTitle,
      content: L.deleteConfirmContent,
      okText: L.deleteOk,
      cancelText: L.deleteCancel,
      onOk: async () => {
        try {
          await deleteTransaction(id, token!);
          message.success(L.deleteSuccess);
          fetchTransactions();
        } catch (err: any) {
          message.error(L.deleteError + err.message);
        }
      },
    });
  }

  useEffect(() => {
    fetchTransactions();
  }, [token]);

  const columns = [
    {
      title: language === "en" ? "Date" : "Tanggal",
      dataIndex: "date",
      key: "date",
    },
    {
      title: language === "en" ? "Type" : "Jenis",
      dataIndex: "type",
      key: "type",
      render: (val: string) => (val === "buy" ? L.labels.buy : L.labels.sell),
    },
    {
      title: L.labels.qty,
      dataIndex: "qty_kg",
      key: "qty_kg",
      render: (val: number) => `${formatNumber(val)} kg`,
    },
    {
      title: L.labels.price,
      dataIndex: "price_per_kg",
      key: "price_per_kg",
      render: (val: number) => formatRupiah(val),
    },
    {
      title: language === "en" ? "Ship cost/km" : "Biaya Kirim/km",
      dataIndex: "shipping_cost_per_km",
      key: "shipping_cost_per_km",
      render: (val: number | null) =>
        val === null ? (language === "en" ? "N/A" : "N/A") : formatRupiah(val),
    },
    {
      title: language === "en" ? "Total" : "Total",
      dataIndex: "total",
      key: "total",
      render: (val: number) => formatRupiah(val),
    },
    ...(mode === "crud"
      ? [
          {
            title: L.labels.actions,
            key: "actions",
            render: (_: any, record: any) => (
              <>
                <Button type="link" onClick={() => setEditing(record)}>
                  {language === "en" ? "Edit" : "Edit"}
                </Button>
                <Button
                  type="link"
                  danger
                  onClick={() => handleDelete(record.id)}
                >
                  {language === "en" ? "Delete" : "Hapus"}
                </Button>
              </>
            ),
          },
        ]
      : []),
  ];

  return (
    <div
      className="p-6 min-h-screen"
      style={{
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* Form Tambah */}
      {mode === "crud" && (
        <div className="app-card mb-6">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ date: dayjs() }}
          >
            <Form.Item
              label={L.labels.type}
              name="type"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option value="buy">{L.labels.buy}</Select.Option>
                <Select.Option value="sell">{L.labels.sell}</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              label={L.labels.date}
              name="date"
              rules={[{ required: true }]}
            >
              <DatePicker format="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item
              label={L.labels.qty}
              name="qty_kg"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
            <Form.Item
              label={L.labels.price}
              name="price_per_kg"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
            <Form.Item label={L.labels.shippingCost} name="shipping_cost_total">
              <InputNumber disabled style={{ width: 240 }} />
            </Form.Item>
            <Form.Item label={L.labels.distance} name="distance_km">
              <Input
                type="number"
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isFinite(v) || v <= 0 || !shippingRatePerKm) {
                    form.setFieldsValue({ shipping_cost_total: undefined });
                    return;
                  }
                  const cost = Math.round(v * Number(shippingRatePerKm));
                  form.setFieldsValue({ shipping_cost_total: cost });
                }}
              />
            </Form.Item>
            <Button htmlType="submit" className="btn-primary">
              {L.addButton}
            </Button>
          </Form>
        </div>
      )}

      {/* Form Edit */}
      {editing && (
        <div className="app-card mb-6">
          <h2 className="text-xl font-bold mb-4">{L.labels.editTitle}</h2>
          <Form
            form={editForm}
            layout="vertical"
            initialValues={{
              type: editing.type,
              date: dayjs(editing.date),
              qty_kg: editing.qty_kg,
              price_per_kg: editing.price_per_kg,
              shipping_cost_total: editing.shipping_cost_total,
              distance_km: editing.distance_km,
            }}
            onFinish={handleUpdate}
          >
            <Form.Item
              label={L.labels.type}
              name="type"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option value="buy">{L.labels.buy}</Select.Option>
                <Select.Option value="sell">{L.labels.sell}</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              label={L.labels.date}
              name="date"
              rules={[{ required: true }]}
            >
              <DatePicker format="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item
              label={L.labels.qty}
              name="qty_kg"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
            <Form.Item
              label={L.labels.price}
              name="price_per_kg"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
            <Form.Item label={L.labels.shippingCost} name="shipping_cost_total">
              <InputNumber disabled style={{ width: 240 }} />
            </Form.Item>
            <Form.Item label={L.labels.distance} name="distance_km">
              <Input
                type="number"
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isFinite(v) || v <= 0 || !shippingRatePerKm) {
                    editForm.setFieldsValue({ shipping_cost_total: undefined });
                    return;
                  }
                  const cost = Math.round(v * Number(shippingRatePerKm));
                  editForm.setFieldsValue({ shipping_cost_total: cost });
                }}
              />
            </Form.Item>
            <Button htmlType="submit" className="btn-primary">
              {L.saveChanges}
            </Button>
            <Button className="ml-2" onClick={() => setEditing(null)}>
              {L.cancel}
            </Button>
          </Form>
        </div>
      )}

      {/* Tabel Transaksi */}
      <div className="app-card themed-table">
        <div style={{ overflowX: "auto" }}>
          <Table
            columns={columns}
            dataSource={transactions}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 5 }}
            summary={(pageData) => {
              let totalAmount = 0;
              pageData.forEach(({ total }) => {
                totalAmount += total;
              });
              return (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={5}>
                    <strong>
                      {language === "en" ? "Page Total" : "Total Transaksi"}
                    </strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4}>
                    <strong>{formatRupiah(totalAmount)}</strong>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              );
            }}
          />
        </div>
      </div>
    </div>
  );
}
