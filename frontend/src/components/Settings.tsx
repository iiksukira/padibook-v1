import { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  Switch,
  message,
  InputNumber,
} from "antd";
import axios from "axios";
import { useAuth } from "../context/useAuth";
import { usePreference } from "../context/PreferenceContext";

export default function Settings() {
  const { token, role } = useAuth();
  const [form] = Form.useForm();
  const {
    language,
    theme,
    setLanguage,
    setTheme,
    shippingRatePerKm,
    setShippingRatePerKm,
  } = usePreference();

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPref, setSavingPref] = useState(false);

  const labelUsername = language === "en" ? "Username" : "Nama Pengguna";
  const labelPassword = language === "en" ? "New Password" : "Password Baru";
  const labelLanguage = language === "en" ? "Language" : "Bahasa";
  const labelTheme = language === "en" ? "Theme" : "Tema";
  const saveProfileText =
    language === "en" ? "Save Changes" : "Simpan Perubahan";
  const savePrefText =
    language === "en" ? "Save Preferences" : "Simpan Preferensi";

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!token) return;
    const fetchAll = async () => {
      try {
        try {
          const profileRes = await axios.get("http://localhost:3000/profile", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const profile = profileRes.data;
          form.setFieldsValue({ username: profile.username ?? "" });
        } catch (e) {}
        try {
          const prefRes = await axios.get("http://localhost:3000/preferences", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const pref = prefRes.data;
          if (pref.language) setLanguage(pref.language);
          if (pref.theme) setTheme(pref.theme);
          if (pref.shipping_rate_per_km != null)
            setShippingRatePerKm(Number(pref.shipping_rate_per_km));
        } catch (e) {}
      } catch (err: any) {
        console.error("Gagal load profile/preferences:", err);
      }
    };
    fetchAll();
  }, [token]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const values = await form.validateFields();
      await axios.put(
        "http://localhost:3000/profile",
        { username: values.username, password: values.password },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      message.success(
        language === "en" ? "Profile updated" : "Profil berhasil diperbarui",
      );
    } catch (err: any) {
      message.error(
        (language === "en"
          ? "Failed to update profile: "
          : "Gagal update profil: ") +
          (err?.response?.data?.message || err.message),
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async () => {
    setSavingPref(true);
    try {
      await axios.post(
        "http://localhost:3000/preferences",
        { language, theme, shipping_rate_per_km: shippingRatePerKm },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setLanguage(language);
      setTheme(theme);
      setShippingRatePerKm(shippingRatePerKm);
      localStorage.setItem("app_language", language);
      localStorage.setItem("app_theme", theme);
      message.success(
        language === "en"
          ? "Preferences saved"
          : "Preferensi berhasil disimpan",
      );
    } catch (err: any) {
      message.error(
        (language === "en"
          ? "Failed to save preferences: "
          : "Gagal simpan preferensi: ") +
          (err?.response?.data?.message || err.message),
      );
    } finally {
      setSavingPref(false);
    }
  };

  return (
    <div
      className="p-6 min-h-screen"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      {/* Profil & Akun */}
      <Card
        title={language === "en" ? "Profile & Account" : "Profil & Akun"}
        className="app-card mb-6"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label={labelUsername}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="password" label={labelPassword}>
            <Input.Password />
          </Form.Item>
          <Button
            className="btn-primary"
            onClick={handleSaveProfile}
            loading={savingProfile}
          >
            {saveProfileText}
          </Button>
        </Form>
      </Card>

      {/* Preferensi Aplikasi */}
      <Card
        title={
          language === "en" ? "Application Preferences" : "Preferensi Aplikasi"
        }
        className="app-card mb-6"
      >
        <Form layout="vertical">
          <Form.Item label={labelLanguage}>
            <Select
              value={language}
              onChange={(val) => {
                setLanguage(val);
              }}
            >
              <Select.Option value="id">Indonesia</Select.Option>
              <Select.Option value="en">English</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label={labelTheme}>
            <Select
              value={theme}
              onChange={(val) => {
                setTheme(val);
              }}
            >
              <Select.Option value="light">
                {language === "en" ? "Light" : "Light"}
              </Select.Option>
              <Select.Option value="dark">
                {language === "en" ? "Dark" : "Dark"}
              </Select.Option>
            </Select>
          </Form.Item>
          {role && (role === "admin" || role === "superadmin") && (
            <Form.Item
              label={
                language === "en"
                  ? "Shipping rate per km"
                  : "Biaya kirim per km"
              }
            >
              <InputNumber
                min={0}
                value={shippingRatePerKm ?? undefined}
                formatter={(v) => `${v}`}
                parser={(v) => Number(v ?? 0)}
                onChange={(val) =>
                  setShippingRatePerKm(val === undefined ? null : Number(val))
                }
                style={{ width: 200 }}
              />
            </Form.Item>
          )}
          <Button
            className="btn-primary"
            onClick={handleSavePreferences}
            loading={savingPref}
          >
            {savePrefText}
          </Button>
        </Form>
      </Card>

      {/* Keamanan */}
      <Card
        title={language === "en" ? "Security" : "Keamanan"}
        className="app-card mb-6"
      >
        <Form layout="vertical">
          <Form.Item label={language === "en" ? "Enable 2FA" : "Aktifkan 2FA"}>
            <Switch defaultChecked={false} />
          </Form.Item>
        </Form>
      </Card>

      {/* Backup & Restore */}
      <Card
        title={language === "en" ? "Backup & Restore" : "Backup & Restore"}
        className="app-card"
      >
        <Button className="btn-primary" style={{ marginRight: 8 }}>
          {language === "en" ? "Backup Database" : "Backup Database"}
        </Button>
        <Button danger className="btn-primary">
          {language === "en" ? "Restore Database" : "Restore Database"}
        </Button>
      </Card>
    </div>
  );
}
