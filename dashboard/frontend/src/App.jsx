
import { useEffect, useState } from "react";
import {
  Activity,
  Database,
  ShieldCheck,
  Gauge,
  Network,
  MapPinned,
} from "lucide-react";

import Login from "./components/auth/Login";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import MetricCard from "./components/metrics/MetricCard";
import AlertsTable from "./components/dashboard/AlertsTable";
import NetworkGraph from "./components/dashboard/NetworkGraph";
import GeographicMap from "./components/dashboard/GeographicMap";
import Accounts from "./components/dashboard/Accounts";
import Blockchain from "./components/dashboard/Blockchain";
import Settings from "./components/dashboard/Settings";

import { generateReportPdf } from "./utils/generateReportPdf";

const pageTitles = {
  overview: "Accueil",
  accounts: "Les comptes",
  alerts: "Alertes Temps Réel",
  network: "Réseau",
  analysis: "Analyse ML / SHAP",
  blockchain: "Blockchain (Preuves)",
  settings: "Paramètres",
};
const metricPresentation = {
  "Transactions reçues": {
    icon: Database,
    color: "#16866f",
  },
  "Transactions analysées": {
    icon: Activity,
    color: "#4285c5",
  },
  "Fraudes détectées par l'IA": {
    icon: ShieldCheck,
    color: "#c18b32",
  },
  "Taux de prédictions positives": {
    icon: Gauge,
    color: "#8b6bc0",
  },
  "Transactions sans score IA": {
    icon: Database,
    color: "#64748b",
  },
};


export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("finguard_token"));

  const [activePage, setActivePage] = useState("overview");
  const [notice, setNotice] = useState("");
  const [networkView, setNetworkView] = useState("graph");

  async function handleLogin({ email, password }) {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Identifiants incorrects.");
    }

    sessionStorage.setItem("finguard_token", data.access_token);
    setToken(data.access_token);
  }

  function handleLogout() {
    sessionStorage.removeItem("finguard_token");
    setToken(null);
    setMetrics([]);
    setAlertTransactions([]);
    setMetricsError("");
    setAlertsError("");
  }

  const [alertTransactions, setAlertTransactions] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState("");

  function handleUpdateAlert(id, newStatus) {
    setAlertTransactions((currentTransactions) =>
      currentTransactions.map((transaction) =>
        transaction.id === id
          ? { ...transaction, status: newStatus }
          : transaction
      )
    );
  }
  const [metrics, setMetrics] = useState([]);
const [metricsLoading, setMetricsLoading] = useState(true);
const [metricsError, setMetricsError] = useState("");

useEffect(() => {
  async function fetchMetrics() {
    if (!token) {
      setMetricsLoading(false);
      return;
    }

    try {
      setMetricsLoading(true);
      setMetricsError("");

      const response = await fetch("/api/metrics", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(`Erreur API : ${response.status}`);
      }

      const data = await response.json();

      const formattedMetrics = data.map((item) => ({
        ...item,
        ...(metricPresentation[item.title] || {}),
        unit: "",
        data: [],
        change: "Données PostgreSQL",
        description: "Indicateur calculé par le backend",
      }));

      setMetrics(formattedMetrics);
    } catch (error) {
      console.error("Erreur de récupération des KPI :", error);
      setMetricsError(
        "Impossible de récupérer les indicateurs. Vérifiez que PostgreSQL et l'API sont démarrés."
      );
    } finally {
      setMetricsLoading(false);
    }
  }

  fetchMetrics();
}, [token]);
useEffect(() => {
  async function fetchAlerts() {
    if (!token) {
      setAlertsLoading(false);
      return;
    }

    try {
      setAlertsLoading(true);
      setAlertsError("");

      const response = await fetch("/api/alerts", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(`Erreur API : ${response.status}`);
      }

      const data = await response.json();
      setAlertTransactions(data);
    } catch (error) {
      console.error("Erreur de récupération des alertes :", error);
      setAlertsError(
        "Impossible de récupérer les alertes depuis PostgreSQL."
      );
    } finally {
      setAlertsLoading(false);
    }
  }

  fetchAlerts();
}, [token]);
  // Génération du rapport PDF complet.
  function handleExport() {
    try {
      generateReportPdf({
        metrics,
        transactions: alertTransactions,
      });

      setNotice("Le rapport PDF a été généré avec succès.");
    } catch (error) {
      console.error("Erreur lors de la génération du PDF :", error);

      setNotice(
        "Erreur : impossible de générer le rapport PDF."
      );
    }

    setTimeout(() => {
      setNotice("");
    }, 4000);
  }

  // Accès au mode démonstration uniquement.
  // L'authentification réelle sera intégrée avec le backend.
  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  const showMetrics = activePage === "overview";
  const showAccounts = activePage === "accounts";
  const showAlerts = ["overview", "alerts"].includes(activePage);
  const showNetwork = activePage === "network";
  const showBlockchain = activePage === "blockchain";
  const showSettings = activePage === "settings";

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <div className="main-area">
        <Header onExport={handleExport} onLogout={handleLogout} />

        <div className="demo-banner">
          Session administrateur authentifiée. Les indicateurs et alertes
          proviennent de PostgreSQL ; certaines sections utilisent encore
          des données de démonstration.
        </div>

        <main className="dashboard-content">
          {activePage !== "network" &&
            !showAccounts &&
            !showBlockchain &&
            !showSettings && (
              <div className="page-heading">
                <div>
                  <p className="eyebrow">
                    FINGUARD AI / SURVEILLANCE
                  </p>
                  <h2>{pageTitles[activePage]}</h2>
                </div>
              </div>
            )}

          {showMetrics && (
            <section className="metrics-grid">
              {metricsLoading ? (
                <p>Chargement des indicateurs...</p>
              ) : metricsError ? (
                <p className="api-error" role="alert">
                  {metricsError}
                </p>
              ) : (
                metrics.map((metric) => (
                  <MetricCard
                    key={metric.title}
                    {...metric}
                  />
                ))
              )}
            </section>
          )}

          {showAccounts && <Accounts />}

          {showAlerts && (
            <section className="overview-alerts-section">
              {alertsLoading ? (
                <p>Chargement des alertes...</p>
              ) : alertsError ? (
                <p className="api-error" role="alert">
                  {alertsError}
                </p>
              ) : (
                <AlertsTable
                  transactions={alertTransactions}
                  onUpdateTransaction={handleUpdateAlert}
                />
              )}
            </section>
          )}

          {showNetwork && (
            <section className="network-page">
              <div className="network-page-heading">
                <div>
                  <p className="eyebrow">
                    FINGUARD AI / SURVEILLANCE
                  </p>

                  <h2>Analyse du réseau financier</h2>

                  <p className="network-page-description">
                    Explore les relations entre les comptes sous deux
                    représentations complémentaires.
                  </p>
                </div>
              </div>

              <div className="network-view-switcher">
                <button
                  type="button"
                  className={`network-view-button ${
                    networkView === "graph" ? "active" : ""
                  }`}
                  onClick={() => setNetworkView("graph")}
                  aria-pressed={networkView === "graph"}
                >
                  <Network size={17} />
                  <span>Vue Graphe</span>
                </button>

                <button
                  type="button"
                  className={`network-view-button ${
                    networkView === "map" ? "active" : ""
                  }`}
                  onClick={() => setNetworkView("map")}
                  aria-pressed={networkView === "map"}
                >
                  <MapPinned size={17} />
                  <span>Vue Géographique</span>
                </button>
              </div>

              <div className="network-visualization">
                {networkView === "graph" ? (
                  <NetworkGraph />
                ) : (
                  <GeographicMap />
                )}
              </div>
            </section>
          )}

          {showBlockchain && (
            <Blockchain token={token} alerts={alertTransactions} />
          )}

          {showSettings && <Settings />}

          {!showMetrics &&
            !showAccounts &&
            !showAlerts &&
            !showNetwork &&
            !showBlockchain &&
            !showSettings && (
              <section className="development-placeholder">
                <div className="placeholder-icon">
                  <Activity size={30} />
                </div>

                <h3>{pageTitles[activePage]}</h3>

                <p>
                  Cette section sera développée dans les prochaines étapes
                  du projet FinGuard AI.
                </p>
              </section>
            )}

          {notice && (
            <div className="notification-toast" role="status">
              {notice}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
