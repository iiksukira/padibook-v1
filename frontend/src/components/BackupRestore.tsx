import { useEffect, useState } from "react";
import { Table, Button, message, Space, Popconfirm } from "antd";
import {
  DownloadOutlined,
  DeleteOutlined,
  UploadOutlined,
  CloudDownloadOutlined,
} from "@ant-design/icons";
import axios from "axios";
import { useAuth } from "../context/useAuth";

export default function BackupRestore() {
  const { token } = useAuth();
  const [backups, setBackups] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Ambil daftar backup
  const fetchBackups = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:3000/superadmin/backup/list",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setBackups(res.data);
    } catch (err: any) {
      message.error(
        "Gagal ambil daftar backup: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchBackups();
  }, [token]);

  // Backup sekarang
  const handleBackup = async () => {
    try {
      const res = await axios.post(
        "http://localhost:3000/superadmin/backup",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      message.success(res.data.message);
      fetchBackups();
    } catch (err: any) {
      message.error(
        "Gagal backup: " + (err?.response?.data?.message || err.message)
      );
    }
  };

  // Restore file
  const handleRestore = async (filename: string) => {
    try {
      const res = await axios.post(
        "http://localhost:3000/superadmin/restore",
        { filename },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      message.success(res.data.message);
    } catch (err: any) {
      message.error(
        "Gagal restore: " + (err?.response?.data?.message || err.message)
      );
    }
  };

  // Unduh file
  const handleDownload = async (filename: string) => {
    try {
      const res = await axios.get(
        `http://localhost:3000/superadmin/backup/download/${filename}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      message.error(
        "Gagal unduh: " + (err?.response?.data?.message || err.message)
      );
    }
  };

  // Hapus file
  const handleDelete = async (filename: string) => {
    try {
      const res = await axios.delete(
        `http://localhost:3000/superadmin/backup/${filename}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      message.success(res.data.message);
      fetchBackups();
    } catch (err: any) {
      message.error(
        "Gagal hapus: " + (err?.response?.data?.message || err.message)
      );
    }
  };

  const columns = [
    { title: "Nama File", dataIndex: "filename", key: "filename" },
    { title: "Ukuran (KB)", dataIndex: "size_kb", key: "size_kb" },
    {
      title: "Tanggal",
      dataIndex: "created_at",
      key: "created_at",
      render: (val: string) => new Date(val).toLocaleString(),
    },
    {
      title: "Aksi",
      key: "actions",
      render: (_: any, record: any) => (
        <Space>
          <Button
            icon={<CloudDownloadOutlined />}
            onClick={() => handleDownload(record.filename)}
          >
            Unduh
          </Button>
          <Button
            icon={<UploadOutlined />}
            onClick={() => handleRestore(record.filename)}
          >
            Pulihkan
          </Button>
          <Popconfirm
            title="Hapus file ini?"
            onConfirm={() => handleDelete(record.filename)}
          >
            <Button danger icon={<DeleteOutlined />}>
              Hapus
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div
      className="p-6 min-h-screen"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      <Button
        className="btn-primary"
        type="primary"
        icon={<DownloadOutlined />}
        onClick={handleBackup}
        style={{ marginBottom: 16 }}
      >
        Backup Sekarang
      </Button>
      <div className="app-card themed-table">
        <div style={{ overflow: "auto" }}>
          {" "}
          <Table
            columns={columns}
            dataSource={backups}
            rowKey="filename"
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
