
import { useMemo, useState } from "react";
import {
  Search,
  Users,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  MapPin,
  ArrowLeft,
  Activity,
  X,
} from "lucide-react";

import {
  networkNodes,
  networkEdges,
  riskLabels,
  riskColors,
  formatAmount,
} from "../../data/networkData";

import "./Accounts.css";

export default function Accounts() {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [selectedAccountId, setSelectedAccountId] = useState(null);

  const cities = useMemo(
    () => [...new Set(networkNodes.map((account) => account.city))].sort(),
    []
  );

  const accounts = useMemo(() => {
    return networkNodes.map((account) => {
      const outgoing = networkEdges.filter(
        (edge) => edge.from === account.id
      );

      const incoming = networkEdges.filter(
        (edge) => edge.to === account.id
      );

      const sentAmount = outgoing.reduce(
        (total, edge) => total + edge.amount,
        0
      );

      const receivedAmount = incoming.reduce(
        (total, edge) => total + edge.amount,
        0
      );

      const sentTransactions = outgoing.reduce(
        (total, edge) => total + edge.count,
        0
      );

      const receivedTransactions = incoming.reduce(
        (total, edge) => total + edge.count,
        0
      );

      const connections = [
        ...outgoing.map((edge) => ({
          accountId: edge.to,
          direction: "outgoing",
          amount: edge.amount,
          count: edge.count,
        })),
        ...incoming.map((edge) => ({
          accountId: edge.from,
          direction: "incoming",
          amount: edge.amount,
          count: edge.count,
        })),
      ];

      return {
        ...account,
        sentAmount,
        receivedAmount,
        sentTransactions,
        receivedTransactions,
        connections,
      };
    });
  }, []);

  const filteredAccounts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return accounts.filter((account) => {
      const matchesSearch =
        account.id.toLowerCase().includes(normalizedSearch) ||
        account.city.toLowerCase().includes(normalizedSearch);

      const matchesRisk =
        riskFilter === "all" || account.risk === riskFilter;

      const matchesCity =
        cityFilter === "all" || account.city === cityFilter;

      return matchesSearch && matchesRisk && matchesCity;
    });
  }, [accounts, search, riskFilter, cityFilter]);

  const selectedAccount = accounts.find(
    (account) => account.id === selectedAccountId
  );

  const riskCounts = {
    high: accounts.filter((account) => account.risk === "high").length,
    medium: accounts.filter((account) => account.risk === "medium").length,
    low: accounts.filter((account) => account.risk === "low").length,
  };

  function getConnectedAccount(accountId) {
    return networkNodes.find((account) => account.id === accountId);
  }

  function openAccount(accountId) {
    setSelectedAccountId(accountId);
  }

  function closeDetails() {
    setSelectedAccountId(null);
  }

  return (
    <section className="accounts-page">
      <div className="accounts-heading">
        <div>
          <p className="eyebrow">FINGUARD AI / SURVEILLANCE</p>
          <h2>Gestion des comptes</h2>
          <p className="accounts-description">
            Consultez les comptes surveillés, leurs niveaux de risque et
            leurs relations financières.
          </p>
        </div>

        <div className="accounts-total">
          <Users size={19} />
          <div>
            <strong>{accounts.length}</strong>
            <span>Comptes recensés</span>
          </div>
        </div>
      </div>

      <div className="accounts-summary">
        <div className="account-summary-card">
          <div className="account-summary-icon total">
            <Users size={19} />
          </div>
          <div>
            <span>Total des comptes</span>
            <strong>{accounts.length}</strong>
          </div>
        </div>

        <div className="account-summary-card">
          <div className="account-summary-icon high">
            <ShieldAlert size={19} />
          </div>
          <div>
            <span>Risque élevé</span>
            <strong>{riskCounts.high}</strong>
          </div>
        </div>

        <div className="account-summary-card">
          <div className="account-summary-icon medium">
            <Activity size={19} />
          </div>
          <div>
            <span>Risque moyen</span>
            <strong>{riskCounts.medium}</strong>
          </div>
        </div>

        <div className="account-summary-card">
          <div className="account-summary-icon low">
            <ShieldAlert size={19} />
          </div>
          <div>
            <span>Risque faible</span>
            <strong>{riskCounts.low}</strong>
          </div>
        </div>
      </div>

      {!selectedAccount ? (
        <>
          <div className="accounts-toolbar">
            <div className="accounts-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Rechercher un identifiant ou une ville..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Effacer la recherche"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={riskFilter}
              onChange={(event) => setRiskFilter(event.target.value)}
              aria-label="Filtrer par niveau de risque"
            >
              <option value="all">Tous les risques</option>
              <option value="high">Risque élevé</option>
              <option value="medium">Risque moyen</option>
              <option value="low">Risque faible</option>
            </select>

            <select
              value={cityFilter}
              onChange={(event) => setCityFilter(event.target.value)}
              aria-label="Filtrer par ville"
            >
              <option value="all">Toutes les villes</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="accounts-table-card">
            <div className="accounts-table-header">
              <div>
                <h3>Liste des comptes</h3>
                <p>
                  {filteredAccounts.length} résultat
                  {filteredAccounts.length > 1 ? "s" : ""}
                </p>
              </div>
              <span className="accounts-table-note">
                Données de démonstration
              </span>
            </div>

            <div className="accounts-table-wrapper">
              <table className="accounts-table">
                <thead>
                  <tr>
                    <th>Identifiant</th>
                    <th>Localisation</th>
                    <th>Solde</th>
                    <th>Transactions</th>
                    <th>Risque</th>
                    <th>Détails</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAccounts.map((account) => (
                    <tr key={account.id}>
                      <td>
                        <div className="account-id-cell">
                          <span className="account-avatar">
                            {account.id.slice(-2)}
                          </span>
                          <strong>{account.id}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="account-city-cell">
                          <MapPin size={14} />
                          {account.city}
                        </span>
                      </td>

                      <td className="account-balance">
                        {account.balance}
                      </td>

                      <td>{account.transactions}</td>

                      <td>
                        <span
                          className="account-risk"
                          style={{
                            color: riskColors[account.risk],
                            backgroundColor: `${riskColors[account.risk]}18`,
                          }}
                        >
                          <span
                            className="account-risk-dot"
                            style={{
                              backgroundColor: riskColors[account.risk],
                            }}
                          />
                          {riskLabels[account.risk]}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="account-details-button"
                          onClick={() => openAccount(account.id)}
                        >
                          Voir détails
                          <ArrowUpRight size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredAccounts.length === 0 && (
                    <tr>
                      <td colSpan="6" className="accounts-empty">
                        Aucun compte ne correspond à votre recherche.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="account-detail-page">
          <button
            type="button"
            className="account-back-button"
            onClick={closeDetails}
          >
            <ArrowLeft size={17} />
            Retour à la liste
          </button>

          <div className="account-detail-header">
            <div className="account-detail-identity">
              <div className="account-detail-avatar">
                <Users size={25} />
              </div>
              <div>
                <p>FICHE DU COMPTE</p>
                <h2>{selectedAccount.id}</h2>
                <span>
                  <MapPin size={14} />
                  {selectedAccount.city}
                </span>
              </div>
            </div>

            <span
              className="account-risk account-detail-risk"
              style={{
                color: riskColors[selectedAccount.risk],
                backgroundColor: `${riskColors[selectedAccount.risk]}18`,
              }}
            >
              <span
                className="account-risk-dot"
                style={{
                  backgroundColor: riskColors[selectedAccount.risk],
                }}
              />
              Risque {riskLabels[selectedAccount.risk].toLowerCase()}
            </span>
          </div>

          <div className="account-detail-stats">
            <div className="account-detail-stat">
              <Wallet size={19} />
              <span>Solde du compte</span>
              <strong>{selectedAccount.balance}</strong>
            </div>

            <div className="account-detail-stat">
              <Activity size={19} />
              <span>Transactions totales</span>
              <strong>{selectedAccount.transactions}</strong>
            </div>

            <div className="account-detail-stat">
              <ArrowUpRight size={19} />
              <span>Montant envoyé</span>
              <strong>{formatAmount(selectedAccount.sentAmount)}</strong>
            </div>

            <div className="account-detail-stat">
              <ArrowDownLeft size={19} />
              <span>Montant reçu</span>
              <strong>{formatAmount(selectedAccount.receivedAmount)}</strong>
            </div>
          </div>

          <div className="account-detail-columns">
            <div className="account-detail-panel">
              <div className="account-panel-heading">
                <div>
                  <h3>Transactions sortantes</h3>
                  <p>
                    {selectedAccount.sentTransactions} opérations
                  </p>
                </div>
                <ArrowUpRight size={19} />
              </div>

              {networkEdges
                .filter((edge) => edge.from === selectedAccount.id)
                .map((edge, index) => {
                  const target = getConnectedAccount(edge.to);

                  return (
                    <div className="account-transaction-row" key={`out-${index}`}>
                      <div>
                        <strong>{target?.id}</strong>
                        <span>
                          Vers {target?.city} · {edge.count} transactions
                        </span>
                      </div>
                      <strong className="transaction-outgoing">
                        -{formatAmount(edge.amount)}
                      </strong>
                    </div>
                  );
                })}

              {selectedAccount.sentTransactions === 0 && (
                <p className="account-no-transactions">
                  Aucune transaction sortante.
                </p>
              )}
            </div>

            <div className="account-detail-panel">
              <div className="account-panel-heading">
                <div>
                  <h3>Transactions entrantes</h3>
                  <p>
                    {selectedAccount.receivedTransactions} opérations
                  </p>
                </div>
                <ArrowDownLeft size={19} />
              </div>

              {networkEdges
                .filter((edge) => edge.to === selectedAccount.id)
                .map((edge, index) => {
                  const source = getConnectedAccount(edge.from);

                  return (
                    <div className="account-transaction-row" key={`in-${index}`}>
                      <div>
                        <strong>{source?.id}</strong>
                        <span>
                          Depuis {source?.city} · {edge.count} transactions
                        </span>
                      </div>
                      <strong className="transaction-incoming">
                        +{formatAmount(edge.amount)}
                      </strong>
                    </div>
                  );
                })}

              {selectedAccount.receivedTransactions === 0 && (
                <p className="account-no-transactions">
                  Aucune transaction entrante.
                </p>
              )}
            </div>
          </div>

          <div className="account-detail-panel account-connections-panel">
            <div className="account-panel-heading">
              <div>
                <h3>Comptes associés</h3>
                <p>
                  {selectedAccount.connections.length} relations dans le réseau
                </p>
              </div>
              <Users size={19} />
            </div>

            {selectedAccount.connections.map((connection, index) => {
              const relatedAccount = getConnectedAccount(
                connection.accountId
              );

              if (!relatedAccount) return null;

              return (
                <div
                  className="account-connection-row"
                  key={`${connection.direction}-${connection.accountId}-${index}`}
                >
                  <div className="connection-account">
                    <span className="account-avatar">
                      {relatedAccount.id.slice(-2)}
                    </span>
                    <div>
                      <strong>{relatedAccount.id}</strong>
                      <span>{relatedAccount.city}</span>
                    </div>
                  </div>

                  <span
                    className={`connection-direction ${
                      connection.direction === "outgoing"
                        ? "outgoing"
                        : "incoming"
                    }`}
                  >
                    {connection.direction === "outgoing"
                      ? "Envoi"
                      : "Réception"}
                  </span>

                  <strong>{formatAmount(connection.amount)}</strong>

                  <span className="connection-count">
                    {connection.count} tx
                  </span>

                  <button
                    type="button"
                    className="connection-open-button"
                    onClick={() => openAccount(relatedAccount.id)}
                    aria-label={`Voir le compte ${relatedAccount.id}`}
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              );
            })}

            {selectedAccount.connections.length === 0 && (
              <p className="account-no-transactions">
                Aucun compte associé.
              </p>
            )}
          </div>

          <p className="account-detail-disclaimer">
            Les informations affichées proviennent du jeu de données de
            démonstration FinGuard AI. Elles ne représentent pas des données
            bancaires réelles.
          </p>
        </div>
      )}
    </section>
  );
}
