import { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Select, message } from "antd";
import axios from "axios";
import { useAuth } from "../context/useAuth";
import { usePreference } from "../context/PreferenceContext";

const { Search } = Input;

export default function UserManagement() {
  const { token } = useAuth();
  const { language } = usePreference();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form] = Form.useForm();

  // state untuk pencarian & filter
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState<string | null>(null);

  // Label dinamis
  const L = {
    searchPlaceholder:
      language === "en" ? "Search username..." : "Cari username...",
    filterRole: language === "en" ? "Filter Role" : "Filter Role",
    addUser: language === "en" ? "Add User" : "Tambah User",
    username: language === "en" ? "Username" : "Username",
    password: language === "en" ? "Password" : "Password",
    role: language === "en" ? "Role" : "Role",
    editUser: language === "en" ? "Edit User" : "Edit User",
    addUserModal: language === "en" ? "Add User" : "Tambah User",
    deleteSuccess: language === "en" ? "User deleted" : "User berhasil dihapus",
    deleteError:
      language === "en" ? "Failed to delete user: " : "Gagal hapus user: ",
    fetchError:
      language === "en" ? "Failed to fetch users: " : "Gagal ambil user: ",
    saveSuccessAdd:
      language === "en" ? "User added" : "User berhasil ditambahkan",
    saveSuccessUpdate:
      language === "en" ? "User updated" : "User berhasil diupdate",
    saveError:
      language === "en" ? "Failed to save user: " : "Gagal simpan user: ",
    roles: {
      SuperAdmin: language === "en" ? "SuperAdmin" : "SuperAdmin",
      Admin: language === "en" ? "Admin" : "Admin",
      Viewer: language === "en" ? "Viewer" : "Viewer",
    },
    actions: language === "en" ? "Actions" : "Aksi",
    createdAt: language === "en" ? "Created At" : "Dibuat Pada",
    editText: language === "en" ? "Edit" : "Edit",
    deleteText: language === "en" ? "Delete" : "Hapus",
    modalOk: language === "en" ? "Save" : "Simpan",
    modalCancel: language === "en" ? "Cancel" : "Batal",
  };

  async function fetchUsers() {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err: any) {
      message.error(
        L.fetchError + (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingUser(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`http://localhost:3000/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success(L.deleteSuccess);
      fetchUsers();
    } catch (err: any) {
      message.error(
        L.deleteError + (err?.response?.data?.message || err.message)
      );
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        await axios.put(
          `http://localhost:3000/users/${editingUser.id}`,
          values,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        message.success(L.saveSuccessUpdate);
      } else {
        await axios.post("http://localhost:3000/users", values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success(L.saveSuccessAdd);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      message.error(
        L.saveError + (err?.response?.data?.message || err.message)
      );
    }
  };

  // filter data berdasarkan search & role
  const filteredUsers = users.filter((u) => {
    const matchSearch = u.username
      .toLowerCase()
      .includes(searchText.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    return matchSearch && matchRole;
  });

  const columns = [
    { title: L.username, dataIndex: "username", key: "username" },
    { title: L.role, dataIndex: "role", key: "role" },
    {
      title: L.createdAt,
      dataIndex: "created_at",
      key: "created_at",
      render: (value: string) =>
        new Date(value).toLocaleString(language === "en" ? "en-US" : "id-ID"),
    },
    {
      title: L.actions,
      key: "action",
      render: (_: any, record: any) => (
        <>
          <Button type="link" onClick={() => handleEdit(record)}>
            {L.editText}
          </Button>
          <Button type="link" danger onClick={() => handleDelete(record.id)}>
            {L.deleteText}
          </Button>
        </>
      ),
    },
  ];

  return (
    <div
      className="p-6 min-h-screen"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      {/* Search & Filter */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <Search
          placeholder={L.searchPlaceholder}
          onSearch={(val) => setSearchText(val)}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: 200 }}
        />
        <Select
          placeholder={L.filterRole}
          allowClear
          style={{ width: 200 }}
          onChange={(val) => setRoleFilter(val)}
          value={roleFilter ?? undefined}
        >
          <Select.Option value="SuperAdmin">{L.roles.SuperAdmin}</Select.Option>
          <Select.Option value="Admin">{L.roles.Admin}</Select.Option>
          <Select.Option value="Viewer">{L.roles.Viewer}</Select.Option>
        </Select>
        <Button className="btn-primary" onClick={handleAdd}>
          {L.addUser}
        </Button>
      </div>

      {/* Tabel User */}
      <div className="app-card themed-table">
        <div style={{ overflowX: "auto" }}>
          <Table
            dataSource={filteredUsers}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 5 }}
          />
        </div>
      </div>

      {/* Modal Tambah/Edit */}
      <Modal
        title={editingUser ? L.editUser : L.addUserModal}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={L.modalOk}
        cancelText={L.modalCancel}
        centered
        bodyStyle={{
          background: "var(--surface)",
          color: "var(--text)",
          borderRadius: "var(--radius)",
          transition: "background var(--transition)",
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label={L.username}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label={L.password}
              rules={[{ required: true, min: 6 }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item name="role" label={L.role} rules={[{ required: true }]}>
            <Select>
              <Select.Option value="SuperAdmin">
                {L.roles.SuperAdmin}
              </Select.Option>
              <Select.Option value="Admin">{L.roles.Admin}</Select.Option>
              <Select.Option value="Viewer">{L.roles.Viewer}</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
