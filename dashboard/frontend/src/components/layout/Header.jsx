import {
  Search,
  Download,
  ChevronDown,
  LogOut,
} from "lucide-react";

import { usePreferences } from "../../context/usePreferences.js";

export default function Header({ onExport, onLogout }) {
  const { t } = usePreferences();

  return (
    <header className="top-header">
      <div className="header-title">
        <h1 title={`FinGuard AI — ${t("dashboardTitle")}`}>
          FinGuard AI — {t("dashboardTitle")}
        </h1>

        <span className="live-indicator">
          <i />
          {t("liveFlow")} · 420 tx/s
        </span>
      </div>

      <div className="header-actions">
        <label className="search-box">
          <Search size={15} />

          <input
            type="search"
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchTransaction")}
          />
        </label>

        <div className="period-selector">
          <span>{t("period")}</span>

          <label>
            <select defaultValue="24h" aria-label={t("period")}>
              <option value="24h">{t("last24h")}</option>
              <option value="7d">{t("last7d")}</option>
              <option value="30d">{t("last30d")}</option>
            </select>

            <ChevronDown size={13} />
          </label>
        </div>

        <button
          type="button"
          className="export-button"
          onClick={onExport}
        >
          <Download size={14} />
          {t("exportReport")}
        </button>

        <button
          type="button"
          className="export-button"
          onClick={onLogout}
          title="Déconnexion"
        >
          <LogOut size={14} />
          Déconnexion
        </button>
      </div>
    </header>
  );
}
