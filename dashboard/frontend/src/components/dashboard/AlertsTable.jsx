
import { Fragment, useMemo, useState } from "react";
import { Ban, Check, FileText } from "lucide-react";

function getRiskLevel(score) {
  if (score >= 75) {
    return { label: "Élevé", className: "risk-high" };
  }

  if (score >= 40) {
    return { label: "Moyen", className: "risk-medium" };
  }

  return { label: "Faible", className: "risk-low" };
}

function getStatusClass(status) {
  switch (status) {
    case "Bloquée":
      return "transaction-blocked";
    case "Approuvée":
      return "transaction-approved";
    case "À examiner":
    case "En revue":
      return "transaction-review";
    case "Enrayée":
      return "transaction-stopped";
    default:
      return "";
  }
}

function belongsToTab(transaction, tab) {
  if (tab === "critical") {
    return Number(transaction.score) >= 75;
  }

  if (tab === "pending") {
    return ["À examiner", "En revue"].includes(transaction.status);
  }

  if (tab === "processed") {
    return ["Bloquée", "Approuvée", "Enrayée"].includes(
      transaction.status
    );
  }

  return true;
}

function formatAmount(amount) {
  return Number(amount).toLocaleString("fr-FR", {
    maximumFractionDigits: 2,
  });
}

export default function AlertsTable({
  transactions = [],
  onUpdateTransaction = () => {},
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  const tabs = useMemo(() => [
    {
      id: "all",
      label: "Toutes les alertes",
      count: transactions.length,
    },
    {
      id: "critical",
      label: "Critiques",
      count: transactions.filter((transaction) =>
        Number(transaction.score) >= 75
      ).length,
    },
    {
      id: "pending",
      label: "En attente",
      count: transactions.filter((transaction) =>
        ["À examiner", "En revue"].includes(transaction.status)
      ).length,
    },
    {
      id: "processed",
      label: "Traitées",
      count: transactions.filter((transaction) =>
        ["Bloquée", "Approuvée", "Enrayée"].includes(
          transaction.status
        )
      ).length,
    },
  ], [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) =>
      belongsToTab(transaction, activeTab)
    );
  }, [transactions, activeTab]);

  function updateTransaction(id, newStatus) {
    onUpdateTransaction(id, newStatus);
  }

  function toggleDetails(id) {
    setExpandedId((current) => (current === id ? null : id));
  }

  return (
    <section className="live-alerts-card">
      <div className="live-alerts-heading">
        <h3>Flux des Transactions Suspectes en Direct (Temps Réel)</h3>
      </div>

      <div
        className="alerts-tabs"
        role="tablist"
        aria-label="Catégories d'alertes"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`alerts-tab ${
              activeTab === tab.id ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab(tab.id);
              setExpandedId(null);
            }}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div className="live-alerts-table-wrapper">
        <table className="live-alerts-table">
          <thead>
            <tr>
              <th>ID TX</th>
              <th>Heure</th>
              <th>Montant (unités)</th>
              <th>Type</th>
              <th>Score de Risque</th>
              <th>Compte origine</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((transaction) => {
                const score = Number(transaction.score);
                const risk = getRiskLevel(score);

                return (
                  <Fragment key={transaction.id}>
                    <tr>
                      <td className="live-tx-id">
                        #{String(transaction.id).replace(/^#/, "")}
                      </td>

                      <td className="live-tx-time">
                        {transaction.time}
                      </td>

                      <td className="live-tx-amount">
                        {formatAmount(transaction.amount)}
                      </td>

                      <td className="live-tx-type">
                        {transaction.type}
                      </td>

                      <td className="live-risk-cell">
                        <div className="live-risk-container">
                          <div className="live-risk-bar">
                            <div
                              className={`live-risk-fill ${risk.className}`}
                              style={{
                                width: `${Math.min(100, Math.max(0, score))}%`,
                              }}
                            />
                          </div>

                          <span
                            className={`live-risk-score ${risk.className}`}
                          >
                            {score.toFixed(2)}%
                          </span>

                          <span
                            className={`live-risk-label ${risk.className}`}
                          >
                            {risk.label}
                          </span>
                        </div>
                      </td>

                      <td className="live-tx-origin">
                        {transaction.origin}
                      </td>

                      <td>
                        <span
                          className={`live-status ${getStatusClass(
                            transaction.status
                          )}`}
                        >
                          {transaction.status}
                        </span>
                      </td>

                      <td>
                        <div className="live-action-buttons">
                          <button
                            type="button"
                            className="action-button action-block"
                            onClick={() =>
                              updateTransaction(transaction.id, "Bloquée")
                            }
                            title="Bloquer la transaction"
                          >
                            <Ban size={11} />
                            Bloquer
                          </button>

                          <button
                            type="button"
                            className="action-button action-approve"
                            onClick={() =>
                              updateTransaction(transaction.id, "Approuvée")
                            }
                            title="Approuver la transaction"
                          >
                            <Check size={11} />
                            Approuver
                          </button>

                          <button
                            type="button"
                            className={`action-button action-details ${
                              expandedId === transaction.id ? "selected" : ""
                            }`}
                            onClick={() => toggleDetails(transaction.id)}
                            title="Afficher les détails de la transaction"
                          >
                            <FileText size={11} />
                            Détails
                          </button>
                        </div>
                      </td>
                    </tr>

                    {expandedId === transaction.id && (
                      <tr className="shap-details-row">
                        <td colSpan={8}>
                          <div className="shap-details-content">
                            <strong>
                              Détails de la transaction — #
                              {String(transaction.id).replace(/^#/, "")}
                            </strong>

                            {transaction.explanation ? (
                              <p>{transaction.explanation}</p>
                            ) : (
                              <p>
                                Aucune explication SHAP n'est actuellement
                                fournie par l'API.
                              </p>
                            )}

                            <span>
                              Score du modèle : {score.toFixed(2)}%
                            </span>

                            <span>
                              Compte destination :{" "}
                              {transaction.destination || "Non disponible"}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="live-empty-state">
                  Aucune transaction dans cette catégorie.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="live-alerts-footer">
        <span>
          {filteredTransactions.length} transaction(s) affichée(s)
        </span>

        <span>Données issues de PostgreSQL</span>
      </div>

      <p className="text-sm">
        Les changements de statut effectués ici sont locaux à l'interface
        et ne sont pas encore enregistrés dans PostgreSQL.
      </p>
    </section>
  );
}
