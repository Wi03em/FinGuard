
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { PreferencesContext } from "./PreferencesContextCore";
import {
  STORAGE_KEY,
  defaultSettings,
  translations,
} from "./preferencesConfig";

function loadSettings() {
  try {
    const savedSettings = localStorage.getItem(STORAGE_KEY);

    if (!savedSettings) {
      return { ...defaultSettings };
    }

    const parsedSettings = JSON.parse(savedSettings);

    return {
      ...defaultSettings,
      ...parsedSettings,
    };
  } catch (error) {
    console.error("Impossible de charger les préférences FinGuard :", error);
    return { ...defaultSettings };
  }
}

function getThemeValue(theme) {
  const normalizedTheme = String(theme || "").toLowerCase();

  const themeValues = {
    clair: "light",
    light: "light",
    sombre: "dark",
    dark: "dark",
    automatique: "auto",
    auto: "auto",
    océan: "ocean",
    ocean: "ocean",
    violet: "violet",
  };

  return themeValues[normalizedTheme] || "light";
}

function getLanguageValue(language) {
  if (language === "English" || language === "Anglais") {
    return "English";
  }

  if (language === "العربية" || language === "Arabe") {
    return "العربية";
  }

  return "Français";
}

export function PreferencesProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);

  const language = getLanguageValue(settings.language);
  const theme = getThemeValue(settings.theme);

  const updateSetting = useCallback((key, value) => {
    setSettings((previousSettings) => ({
      ...previousSettings,
      [key]: value,
    }));
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setSettings((previousSettings) => ({
      ...previousSettings,
      ...newSettings,
    }));
  }, []);

  const savePreferences = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error("Impossible d'enregistrer les préférences :", error);
      return false;
    }
  }, [settings]);

  const resetPreferences = useCallback(() => {
    setSettings({ ...defaultSettings });
  }, []);

  const t = useCallback(
    (key) => translations[language]?.[key] || translations.Français[key] || key,
    [language]
  );

  useEffect(() => {
    const root = document.documentElement;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Erreur lors de la sauvegarde des préférences :", error);
    }

    root.lang =
      language === "العربية"
        ? "ar"
        : language === "English"
          ? "en"
          : "fr";

    root.dir = language === "العربية" ? "rtl" : "ltr";
    root.dataset.theme = theme;

    if (theme === "auto") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

      const applySystemTheme = () => {
        root.dataset.resolvedTheme = mediaQuery.matches ? "dark" : "light";
      };

      applySystemTheme();
      mediaQuery.addEventListener("change", applySystemTheme);

      return () => {
        mediaQuery.removeEventListener("change", applySystemTheme);
      };
    }

    root.dataset.resolvedTheme = theme === "dark" ? "dark" : "light";
  }, [settings, language, theme]);

  const value = useMemo(
    () => ({
      settings,
      setSettings,
      updateSetting,
      updateSettings,
      savePreferences,
      resetPreferences,
      language,
      theme,
      t,
    }),
    [
      settings,
      updateSetting,
      updateSettings,
      savePreferences,
      resetPreferences,
      language,
      theme,
      t,
    ]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
