
import { useState } from "react";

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

import { initialTransactions } from "./data/alertsData";
import { generateReportPdf } from "./utils/generateReportPdf";

const pageTitles = {
  overview: "Accueil",
  accounts: "Les comptes",
  alerts: "Alertes Temps Réel",
  network: "Réseau",
  analysis: "Analyse ML / SHAP",
  blockchain: "Blockchain (Preuves)",
  simulator: "Simulateur",
  settings: "Paramètres",
};

const metrics = [
  {
    title: "DÉBIT DE TRANSACTIONS",
    value: "420",
    unit: "tx/s",
    icon: Activity,
    color: "#16866f",
    change: "+4,2 %",
    description: "vs période précédente",
    data: [
      { value: 280 },
      { value: 310 },
      { value: 295 },
      { value: 350 },
      { value: 330 },
      { value: 390 },
      { value: 420 },
    ],
  },
  {
    title: "VOLUME ANALYSÉ (24H)",
    value: "142 850",
    unit: "transactions",
    icon: Database,
    color: "#4285c5",
    change: "+1,8 %",
    description: "vs période précédente",
    data: [
      { value: 100 },
      { value: 125 },
      { value: 118 },
      { value: 150 },
      { value: 145 },
      { value: 175 },
      { value: 190 },
    ],
  },
  {
    title: "FONDS SÉCURISÉS",
    value: "485 200",
    unit: "TND",
    icon: ShieldCheck,
    color: "#c18b32",
    change: "Blocages simulés",
    description: "montant des transactions bloquées",
    data: [
      { value: 60 },
      { value: 75 },
      { value: 70 },
      { value: 95 },
      { value: 90 },
      { value: 115 },
      { value: 130 },
    ],
  },
  {
    title: "LATENCE D'INFÉRENCE",
    value: "182",
    unit: "ms",
    icon: Gauge,
    color: "#8b6bc0",
    change: "F1 : 0,985",
    description: "score d'évaluation du modèle",
    secondary: "F1 issu de l'évaluation hors ligne",
    data: [
      { value: 230 },
      { value: 215 },
      { value: 220 },
      { value: 195 },
      { value: 205 },
      { value: 190 },
      { value: 182 },
    ],
  },
];

export default function App() {
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [activePage, setActivePage] = useState("overview");
  const [notice, setNotice] = useState("");
  const [networkView, setNetworkView] = useState("graph");

  const [alertTransactions, setAlertTransactions] =
    useState(initialTransactions);

  function handleUpdateAlert(id, newStatus) {
    setAlertTransactions((currentTransactions) =>
      currentTransactions.map((transaction) =>
        transaction.id === id
          ? { ...transaction, status: newStatus }
          : transaction
      )
    );
  }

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
  if (!isDemoMode) {
    return (
      <Login onDemoAccess={() => setIsDemoMode(true)} />
    );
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
        <Header onExport={handleExport} />

        <div className="demo-banner">
          Mode démonstration : accès sans authentification backend.
          Toutes les données affichées sont simulées.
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
              {metrics.map((metric) => (
                <MetricCard
                  key={metric.title}
                  {...metric}
                />
              ))}
            </section>
          )}

          {showAccounts && <Accounts />}

          {showAlerts && (
            <section className="overview-alerts-section">
              <AlertsTable
                transactions={alertTransactions}
                onUpdateTransaction={handleUpdateAlert}
              />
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

          {showBlockchain && <Blockchain />}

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
