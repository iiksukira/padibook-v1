import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./useAuth";
import { ConfigProvider, theme as antdTheme } from "antd";

type Language = "id" | "en";
type ThemeMode = "light" | "dark";

type Preference = {
  language: Language;
  theme: ThemeMode;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
};

const PreferenceContext = createContext<Preference>({
  language: "id",
  theme: "light",
  setLanguage: () => {},
  setTheme: () => {},
});

export const usePreference = () => useContext(PreferenceContext);

const LS_KEYS = {
  language: "app_language",
  theme: "app_theme",
};

export const PreferenceProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { token } = useAuth();

  // === State awal dari localStorage ===
  const [language, setLanguageState] = useState<Language>(() => {
    const v = localStorage.getItem(LS_KEYS.language);
    return v === "en" ? "en" : "id";
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const v = localStorage.getItem(LS_KEYS.theme);
    return v === "dark" ? "dark" : "light";
  });

  // === Setter dengan persistensi ===
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(LS_KEYS.language, lang);
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem(LS_KEYS.theme, mode);
  };

  // === Sinkronisasi ke <html data-theme="..."> ===
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // === Ambil preferensi dari backend (jika ada endpoint) ===
  useEffect(() => {
    let mounted = true;
    const fetchPreferences = async () => {
      if (!token) return;
      try {
        const res = await axios.get("/settings/preferences", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!mounted) return;
        const pref = res.data || {};

        if (pref.language === "id" || pref.language === "en") {
          setLanguage(pref.language);
        }
        if (pref.theme === "light" || pref.theme === "dark") {
          setTheme(pref.theme);
        }
      } catch (err) {
        // Fallback: tetap pakai localStorage, jangan crash
        console.warn(
          "Preferensi backend tidak tersedia, pakai localStorage:",
          err
        );
      }
    };

    fetchPreferences();
    return () => {
      mounted = false;
    };
  }, [token]);

  // === Konfigurasi Ant Design Theme ===
  const antdThemeConfig = {
    token: {
      colorPrimary: "var(--green-rice)",
      colorText: "var(--text)",
      colorBgContainer: "var(--surface)",
      borderRadius: 8,
      boxShadow: "var(--shadow-soft)",
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'",
    },
    algorithm:
      theme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
  };

  return (
    <PreferenceContext.Provider
      value={{ language, theme, setLanguage, setTheme }}
    >
      <ConfigProvider theme={antdThemeConfig}>{children}</ConfigProvider>
    </PreferenceContext.Provider>
  );
};
