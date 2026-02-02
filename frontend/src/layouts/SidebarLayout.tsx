import { useState, type JSX } from "react";
import { Layout, Menu, Button, Grid, Drawer } from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  DatabaseOutlined,
  SettingOutlined,
  FileTextOutlined,
  MenuOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import { useAuth } from "../context/useAuth";
import Dashboard from "../components/Dashboard";
import Transactions from "../components/Transactions";
import Report from "../components/Report";
import UserManagement from "../components/UserManagement";
import Settings from "../components/Settings";
import BackupRestore from "../components/BackupRestore";
import { usePreference } from "../context/PreferenceContext";
import Logo from "../assets/PadiBookV1.png";

const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

type Role = "superadmin" | "admin" | "viewer";
interface MenuItem {
  key: string;
  label: string;
  icon: JSX.Element;
}

export default function SidebarLayout() {
  const { role, logout } = useAuth();
  const [selectedKey, setSelectedKey] = useState("dashboard");
  const { language } = usePreference();
  const screens = useBreakpoint();
  const [mobileOpen, setMobileOpen] = useState(false);

  const normalizedRole: Role = (role?.toLowerCase() as Role) ?? "viewer";
  const labels = {
    dashboard: language === "en" ? "Dashboard" : "Dasbor",
    transactions: language === "en" ? "Transactions" : "Transaksi",
    report: language === "en" ? "Report" : "Laporan",
    users: language === "en" ? "Manage Users" : "Kelola User/Akun",
    settings: language === "en" ? "Settings" : "Pengaturan",
    backup: language === "en" ? "Backup & Restore" : "Cadangkan & Pulihkan",
  };

  const menus: Record<Role, MenuItem[]> = {
    superadmin: [
      {
        key: "dashboard",
        label: labels.dashboard,
        icon: <DashboardOutlined />,
      },
      {
        key: "transactions",
        label: labels.transactions,
        icon: <DollarOutlined />,
      },
      { key: "report", label: labels.report, icon: <FileTextOutlined /> },
      { key: "users", label: labels.users, icon: <UserOutlined /> },
      { key: "settings", label: labels.settings, icon: <SettingOutlined /> },
      { key: "backup", label: labels.backup, icon: <DatabaseOutlined /> },
    ],
    admin: [
      {
        key: "dashboard",
        label: labels.dashboard,
        icon: <DashboardOutlined />,
      },
      {
        key: "transactions",
        label: labels.transactions,
        icon: <DollarOutlined />,
      },
      { key: "report", label: labels.report, icon: <FileTextOutlined /> },
      { key: "settings", label: labels.settings, icon: <SettingOutlined /> },
    ],
    viewer: [
      {
        key: "dashboard",
        label: labels.dashboard,
        icon: <DashboardOutlined />,
      },
      {
        key: "transactions",
        label: labels.transactions,
        icon: <DollarOutlined />,
      },
      { key: "settings", label: labels.settings, icon: <SettingOutlined /> },
    ],
  };

  const roleMenus = menus[normalizedRole] ?? [];

  const SidebarContent = (
    <div style={{ padding: 16 }}>
      {/* Logo + Title */}
      <div
        style={{
          marginBottom: 12,
          textAlign: "center",
          borderBottom: "1px solid rgba(255,255,255,0.15)",
          paddingBottom: 8,
        }}
      >
        <img
          src={Logo}
          alt="PadiBook Logo"
          style={{
            width: 48,
            height: 48,
            objectFit: "contain",
            margin: "0 auto 8px",
          }}
        />
        <div style={{ fontSize: 18, fontWeight: "bold", color: "#fff" }}>
          PadiBook V.1
        </div>
      </div>

      {/* Role badge */}
      <div
        style={{
          width: "100%",
          textAlign: "center",
          marginBottom: 16,
          fontSize: 14,
          fontWeight: 600,
          color: "#fff",
          background: "rgba(255,255,255,0.1)",
          borderRadius: 8,
          padding: "6px 12px",
          display: "inline-block",
        }}
      >
        {normalizedRole === "superadmin" && "Super Admin"}
        {normalizedRole === "admin" && "Admin"}
        {normalizedRole === "viewer" && "Viewer"}
      </div>

      {/* Menu */}
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        items={roleMenus}
        style={{ background: "transparent" }}
        onClick={(e) => {
          setSelectedKey(e.key);
          if (screens.xs) setMobileOpen(false);
        }}
      />

      <div style={{ marginTop: 24 }}>
        <Button danger block onClick={logout}>
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {!screens.xs && (
        <Sider
          width={260}
          style={{
            position: "fixed",
            insetInlineStart: 0,
            top: 0,
            bottom: 0,
            background:
              "linear-gradient(180deg, var(--blue-700) 0%, var(--blue-600) 100%)",
            zIndex: 100,
          }}
        >
          {SidebarContent}
        </Sider>
      )}

      {screens.xs && (
        <Drawer
          placement="left"
          closable={false}
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          width={260}
          bodyStyle={{ padding: 0, background: "var(--blue-700)" }}
        >
          {SidebarContent}
        </Drawer>
      )}

      <Layout
        style={{
          marginLeft: screens.xs ? 0 : 260,
          transition: "margin-left .3s",
        }}
      >
        <Header
          style={{
            background: "var(--surface)",
            borderBottom: "1px solid rgba(0,0,0,.05)",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {screens.xs && (
              <Button
                shape="circle"
                icon={<MenuOutlined />}
                onClick={() => setMobileOpen(true)}
                style={{
                  position: "fixed",
                  right: 14,
                  top: 14,
                  zIndex: 1000,
                  boxShadow: "0 4px 10px rgba(0,0,0,.2)",
                }}
              />
            )}
            <h1 style={{ margin: 0, fontSize: 20 }}>
              {roleMenus.find((m) => m.key === selectedKey)?.label ?? "Menu"}
            </h1>
          </div>
        </Header>

        <Content style={{ margin: 12 }}>
          {selectedKey === "dashboard" && <Dashboard />}
          {selectedKey === "transactions" &&
            (normalizedRole === "viewer" ? (
              <Transactions mode="table" />
            ) : (
              <Transactions mode="crud" />
            ))}
          {selectedKey === "report" && normalizedRole !== "viewer" && (
            <Report />
          )}
          {selectedKey === "users" && normalizedRole === "superadmin" && (
            <UserManagement />
          )}
          {selectedKey === "settings" && <Settings />}
          {selectedKey === "backup" && normalizedRole === "superadmin" && (
            <BackupRestore />
          )}
        </Content>
      </Layout>
    </Layout>
  );
}
