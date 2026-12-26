
import { Fragment, useMemo, useState } from "react";
import { Ban, Check, FileText } from "lucide-react";

import {
  initialTransactions,
  alertTabCounts,
} from "../../data/alertsData";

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
    return transaction.score >= 75;
  }

  if (tab === "pending") {
    return transaction.status === "En revue";
  }

  if (tab === "processed") {
    return ["Bloquée", "Approuvée", "Enrayée"].includes(
      transaction.status
    );
  }

  return true;
}

function formatAmount(amount) {
  return `${Number(amount).toLocaleString("fr-FR")} TND`;
}

export default function AlertsTable({
  transactions = initialTransactions,
  onUpdateTransaction = () => {},
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  const tabs = [
    {
      id: "all",
      label: "Toutes les alertes",
      count: alertTabCounts.all,
    },
    {
      id: "critical",
      label: "Critiques",
      count: alertTabCounts.critical,
    },
    {
      id: "pending",
      label: "En attente",
      count: alertTabCounts.pending,
    },
    {
      id: "processed",
      label: "Traitées",
      count: alertTabCounts.processed,
    },
  ];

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
              <th>Montant</th>
              <th>Type</th>
              <th>Score de Risque</th>
              <th>Origine</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((transaction) => {
                const risk = getRiskLevel(transaction.score);

                return (
                  <Fragment key={transaction.id}>
                    <tr>
                      <td className="live-tx-id">
                        #{transaction.id.replace(/^#/, "")}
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
                                width: `${transaction.score}%`,
                              }}
                            />
                          </div>

                          <span
                            className={`live-risk-score ${risk.className}`}
                          >
                            {transaction.score}%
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
                              updateTransaction(
                                transaction.id,
                                "Bloquée"
                              )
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
                              updateTransaction(
                                transaction.id,
                                "Approuvée"
                              )
                            }
                            title="Approuver la transaction"
                          >
                            <Check size={11} />
                            Approuver
                          </button>

                          <button
                            type="button"
                            className={`action-button action-details ${
                              expandedId === transaction.id
                                ? "selected"
                                : ""
                            }`}
                            onClick={() =>
                              toggleDetails(transaction.id)
                            }
                            title="Afficher les détails SHAP"
                          >
                            <FileText size={11} />
                            Détails SHAP
                          </button>
                        </div>
                      </td>
                    </tr>

                    {expandedId === transaction.id && (
                      <tr className="shap-details-row">
                        <td colSpan={8}>
                          <div className="shap-details-content">
                            <strong>
                              Explication du risque — #{transaction.id.replace(/^#/, "")}
                            </strong>

                            <p>{transaction.explanation}</p>

                            <span>
                              Score du modèle : {transaction.score}%
                            </span>

                            <span>
                              Facteurs présentés à titre de démonstration.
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

        <span>Données de démonstration</span>
      </div>
    </section>
  );
}
