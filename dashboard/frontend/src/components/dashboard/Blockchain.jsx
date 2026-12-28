
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Blocks,
  ShieldCheck,
  ShieldAlert,
  Clock3,
  Hash,
  Search,
  Activity,
  CheckCircle2,
  Fingerprint,
  RefreshCw,
  Database,
} from "lucide-react";

import "./Blockchain.css";

const API = "/api/blockchain";

function formatAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";

  return `${amount.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TND`;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("fr-FR");
}

function shortHash(value) {
  if (!value) return "Non disponible";
  if (value.length < 24) return value;

  return `${value.slice(0, 12)}...${value.slice(-10)}`;
}

function getRiskInfo(score) {
  const value = Number(score) || 0;

  if (value >= 75) {
    return { level: "high", label: "Risque élevé" };
  }

  if (value >= 40) {
    return { level: "medium", label: "Risque moyen" };
  }

  return { level: "low", label: "Risque faible" };
}

export default function Blockchain({ token, alerts = [] }) {
  const [status, setStatus] = useState(null);
  const [proofs, setProofs] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verification, setVerification] = useState(null);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    }),
    [token]
  );

  const loadData = useCallback(async () => {
    if (!token) {
      setError("Session expirée. Veuillez vous reconnecter.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [statusResponse, proofsResponse] = await Promise.all([
        fetch(`${API}/status`, { headers }),
        fetch(`${API}/proofs`, { headers }),
      ]);

      if (statusResponse.status === 401 || proofsResponse.status === 401) {
        throw new Error("Session expirée. Veuillez vous reconnecter.");
      }

      if (!statusResponse.ok || !proofsResponse.ok) {
        throw new Error("Impossible de récupérer les données Blockchain.");
      }

      const statusData = await statusResponse.json();
      const proofsData = await proofsResponse.json();

      setStatus(statusData);
      setProofs(Array.isArray(proofsData) ? proofsData : []);

    } catch (err) {
      setError(err.message || "Erreur de connexion à l'API.");
    } finally {
      setLoading(false);
    }
  }, [headers, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Fusion des alertes IA et des preuves réellement enregistrées.
  const records = useMemo(() => {
    const proofMap = new Map(
      proofs.map((proof) => [proof.alert_id, proof])
    );

    const alertMap = new Map();

    alerts.forEach((alert) => {
      if (!alert.id) return;

      alertMap.set(alert.id, {
        id: alert.id,
        amount: alert.amount,
        risk: Number(alert.score) || 0,
        from: alert.origin,
        to: alert.destination,
        type: alert.type,
        date: alert.transaction_date || alert.time,
      });
    });

    proofs.forEach((proof) => {
      if (!alertMap.has(proof.alert_id)) {
        alertMap.set(proof.alert_id, {
          id: proof.alert_id,
          amount: proof.amount,
          risk: Number(proof.risk_score) || 0,
          from: "—",
          to: "—",
          type: proof.transaction_category || "—",
          date: proof.transaction_timestamp,
        });
      }
    });

    return Array.from(alertMap.values()).map((alert) => {
      const proof = proofMap.get(alert.id);

      return {
        ...alert,
        proof,
        registered: Boolean(proof),
        block: proof?.block_number ?? null,
        hash: proof?.proof_hash ?? null,
        txHash: proof?.tx_hash ?? null,
        network: proof?.network ?? null,
        chainId: proof?.chain_id ?? null,
        contract: proof?.contract_address ?? null,
      };
    }).sort((a, b) => {
      if (a.registered !== b.registered) {
        return a.registered ? -1 : 1;
      }

      return Number(b.risk) - Number(a.risk);
    });
  }, [alerts, proofs]);

  useEffect(() => {
    if (records.length === 0) {
      setSelectedId("");
      return;
    }

    if (!records.some((record) => record.id === selectedId)) {
      setSelectedId(records[0].id);
    }
  }, [records, selectedId]);

  const selectedRecord = records.find(
    (record) => record.id === selectedId
  );

  const filteredRecords = records.filter((record) => {
    const matchesSearch = [
      record.id,
      record.from,
      record.to,
      record.type,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "registered" && record.registered) ||
      (statusFilter === "pending" && !record.registered);

    return matchesSearch && matchesStatus;
  });

  const registeredCount = records.filter(
    (record) => record.registered
  ).length;

  const highRiskCount = records.filter(
    (record) => Number(record.risk) >= 75
  ).length;

  const latestBlock = status?.latest_block ?? 0;
  const riskInfo = selectedRecord
    ? getRiskInfo(selectedRecord.risk)
    : getRiskInfo(0);

  async function registerProof() {
    if (!selectedRecord || selectedRecord.registered) return;

    setActionLoading(true);
    setMessage("");
    setError("");
    setVerification(null);

    try {
      const response = await fetch(
        `${API}/proofs/${encodeURIComponent(selectedRecord.id)}`,
        {
          method: "POST",
          headers,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Échec de l'enregistrement de la preuve."
        );
      }

      setMessage(
        data.already_registered
          ? "Cette preuve était déjà enregistrée."
          : `Preuve enregistrée dans le bloc ${data.block_number}.`
      );

      await loadData();

    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function verifyProof() {
    if (!selectedRecord || !selectedRecord.registered) return;

    setActionLoading(true);
    setMessage("");
    setError("");
    setVerification(null);

    try {
      const response = await fetch(
        `${API}/proofs/${encodeURIComponent(selectedRecord.id)}/verify`,
        { headers }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Échec de la vérification."
        );
      }

      setVerification(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="blockchain-page">

      <div className="blockchain-heading">
        <div>
          <h2>Registre Blockchain</h2>
          <p className="blockchain-description">
            Traçabilité et vérification des preuves des alertes financières.
          </p>
        </div>

        <div className="blockchain-network-status">
          <span
            className="blockchain-status-dot"
            style={{
              background: status?.connected ? "#199b76" : "#d94c53",
            }}
          />
          {status?.connected
            ? `Connecté · ${status.network}`
            : loading
              ? "Connexion..."
              : "Déconnecté"}
          <button
            type="button"
            onClick={loadData}
            title="Actualiser"
            disabled={loading}
            style={{
              border: 0,
              background: "transparent",
              cursor: "pointer",
              color: "inherit",
              display: "inline-flex",
            }}
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {error && (
        <div className="blockchain-integrity-note" style={{
          color: "#c34d4d",
          background: "#fff3f1",
        }}>
          <ShieldAlert size={18} />
          <div>
            <strong>Erreur</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {message && (
        <div className="blockchain-integrity-note">
          <CheckCircle2 size={18} />
          <div>
            <strong>Opération terminée</strong>
            <p>{message}</p>
          </div>
        </div>
      )}

      <div className="blockchain-overview">

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon">
            <Database size={20} />
          </div>
          <div>
            <span>Alertes IA disponibles</span>
            <strong>{records.length}</strong>
          </div>
        </div>

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon success">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span>Preuves enregistrées</span>
            <strong>{registeredCount}</strong>
          </div>
        </div>

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon danger">
            <ShieldAlert size={20} />
          </div>
          <div>
            <span>Alertes à risque élevé</span>
            <strong>{highRiskCount}</strong>
          </div>
        </div>

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon">
            <Blocks size={20} />
          </div>
          <div>
            <span>Dernier bloc</span>
            <strong>{latestBlock}</strong>
          </div>
        </div>

      </div>

      <div className="blockchain-main-grid">

        <section className="blockchain-card">

          <div className="blockchain-card-heading">
            <div className="blockchain-card-title">
              <div className="blockchain-card-icon">
                <Blocks size={19} />
              </div>
              <div>
                <h3>Registre des alertes</h3>
                <p>Alertes IA et preuves Blockchain réelles</p>
              </div>
            </div>

            <span className="ledger-record-count">
              {filteredRecords.length} résultat(s)
            </span>
          </div>

          <div className="blockchain-filters">
            <div className="blockchain-search">
              <Search size={15} />
              <input
                type="text"
                placeholder="Rechercher une alerte..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="registered">Enregistrées</option>
              <option value="pending">Non enregistrées</option>
            </select>
          </div>

          <div className="blockchain-table-wrapper">
            <table className="blockchain-table">
              <thead>
                <tr>
                  <th>ALERTE</th>
                  <th>BLOC</th>
                  <th>MONTANT</th>
                  <th>RISQUE IA</th>
                  <th>STATUT</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => {
                  const risk = getRiskInfo(record.risk);

                  return (
                    <tr
                      key={record.id}
                      className={
                        selectedId === record.id ? "selected" : ""
                      }
                      onClick={() => {
                        setSelectedId(record.id);
                        setVerification(null);
                        setMessage("");
                      }}
                    >
                      <td>
                        <div className="ledger-transaction">
                          <strong>{record.id}</strong>
                          <span>
                            {record.from} → {record.to}
                          </span>
                        </div>
                      </td>

                      <td className="ledger-block">
                        {record.block ?? "—"}
                      </td>

                      <td className="ledger-amount">
                        {formatAmount(record.amount)}
                      </td>

                      <td>
                        <span className={`ledger-risk ${risk.level}`}>
                          {Number(record.risk).toFixed(1)}%
                        </span>
                      </td>

                      <td>
                        <span
                          className={`ledger-status ${
                            record.registered ? "confirmed" : "pending"
                          }`}
                        >
                          <span />
                          {record.registered ? "Enregistrée" : "En attente"}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {!loading && filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="5" className="blockchain-empty">
                      Aucune alerte ne correspond aux critères.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan="5" className="blockchain-empty">
                      Chargement des données...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="blockchain-table-hint">
            Sélectionnez une alerte pour consulter sa preuve ou l'enregistrer.
          </p>

        </section>

        <section className="blockchain-card blockchain-risk-card">

          <div className="blockchain-card-heading">
            <div className="blockchain-card-title">
              <div className="blockchain-card-icon risk-icon">
                <Activity size={19} />
              </div>
              <div>
                <h3>Analyse du risque IA</h3>
                <p>Score associé à l'alerte sélectionnée</p>
              </div>
            </div>
          </div>

          {selectedRecord ? (
            <>
              <div className="risk-selected-transaction">
                <span>IDENTIFIANT DE L'ALERTE</span>
                <strong>{selectedRecord.id}</strong>
                <p>
                  {selectedRecord.from} → {selectedRecord.to}
                </p>
              </div>

              <div className={`risk-score-display ${riskInfo.level}`}>
                <div className="risk-score-circle">
                  <svg viewBox="0 0 180 180">
                    <circle
                      className="risk-circle-background"
                      cx="90"
                      cy="90"
                      r="72"
                    />
                    <circle
                      className="risk-circle-progress"
                      cx="90"
                      cy="90"
                      r="72"
                      strokeDasharray={`${
                        (Math.min(100, Math.max(0, Number(selectedRecord.risk))) / 100) *
                        452.4
                      } 452.4`}
                    />
                  </svg>

                  <div className="risk-score-value">
                    <strong>
                      {Number(selectedRecord.risk).toFixed(1)}
                    </strong>
                    <span>%</span>
                  </div>
                </div>

                <span className={`risk-score-label ${riskInfo.level}`}>
                  {riskInfo.label}
                </span>

                <p>Score fourni par le système de détection IA</p>
              </div>

              <div className="risk-score-scale">
                <div>
                  <span className="scale-dot low" />
                  Risque faible
                  <strong>0–39%</strong>
                </div>
                <div>
                  <span className="scale-dot medium" />
                  Risque moyen
                  <strong>40–74%</strong>
                </div>
                <div>
                  <span className="scale-dot high" />
                  Risque élevé
                  <strong>75–100%</strong>
                </div>
              </div>

              <div className="risk-amount-info">
                <span>Montant de la transaction</span>
                <strong>{formatAmount(selectedRecord.amount)}</strong>
              </div>

              <div className="risk-model-note">
                <Activity size={15} />
                <span>
                  Le score est issu des alertes retournées par l'API FinGuard.
                  Il n'est pas recalculé dans cette interface.
                </span>
              </div>
            </>
          ) : (
            <p className="blockchain-empty">Aucune alerte sélectionnée.</p>
          )}

        </section>

      </div>

      <section className="blockchain-card blockchain-proof-card">

        <div className="blockchain-card-heading">
          <div className="blockchain-card-title">
            <div className="blockchain-card-icon">
              <Fingerprint size={19} />
            </div>
            <div>
              <h3>Détails et vérification de la preuve</h3>
              <p>Informations provenant du contrat et de PostgreSQL</p>
            </div>
          </div>
        </div>

        {selectedRecord && (
          <>
            <div className="proof-details-grid">

              <div className="proof-detail">
                <span>Identifiant de l'alerte</span>
                <strong>{selectedRecord.id}</strong>
              </div>

              <div className="proof-detail">
                <span><Blocks size={13} /> Numéro du bloc</span>
                <strong>{selectedRecord.block ?? "Pas encore enregistré"}</strong>
              </div>

              <div className="proof-detail">
                <span><Clock3 size={13} /> Date de transaction</span>
                <strong>{formatDate(selectedRecord.date)}</strong>
              </div>

              <div className="proof-detail">
                <span>Type de transaction</span>
                <strong>{selectedRecord.type || "—"}</strong>
              </div>

              <div className="proof-detail proof-hash">
                <span><Hash size={13} /> Hash SHA-256</span>
                <strong title={selectedRecord.hash || ""}>
                  {shortHash(selectedRecord.hash)}
                </strong>
              </div>

              <div className="proof-detail proof-hash">
                <span><Fingerprint size={13} /> Transaction Blockchain</span>
                <strong title={selectedRecord.txHash || ""}>
                  {shortHash(selectedRecord.txHash)}
                </strong>
              </div>

              <div className="proof-detail">
                <span>Réseau</span>
                <strong>
                  {selectedRecord.network || status?.network || "—"}
                </strong>
              </div>

              <div className="proof-detail proof-hash">
                <span>Adresse du contrat</span>
                <strong title={selectedRecord.contract || status?.contract_address || ""}>
                  {shortHash(
                    selectedRecord.contract || status?.contract_address
                  )}
                </strong>
              </div>

            </div>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 18,
            }}>
              {!selectedRecord.registered ? (
                <button
                  type="button"
                  onClick={registerProof}
                  disabled={actionLoading || !status?.connected}
                  style={{
                    border: 0,
                    borderRadius: 8,
                    padding: "11px 16px",
                    background: "#218c73",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                    opacity: actionLoading || !status?.connected ? 0.55 : 1,
                  }}
                >
                  <ShieldCheck size={15} style={{
                    verticalAlign: "middle",
                    marginRight: 7,
                  }} />
                  {actionLoading ? "Enregistrement..." : "Enregistrer la preuve"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={verifyProof}
                  disabled={actionLoading}
                  style={{
                    border: 0,
                    borderRadius: 8,
                    padding: "11px 16px",
                    background: "#218c73",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                    opacity: actionLoading ? 0.55 : 1,
                  }}
                >
                  <ShieldCheck size={15} style={{
                    verticalAlign: "middle",
                    marginRight: 7,
                  }} />
                  {actionLoading ? "Vérification..." : "Vérifier l'intégrité"}
                </button>
              )}
            </div>

            {verification && (
              <div
                className="blockchain-integrity-note"
                style={{
                  marginTop: 15,
                  color: verification.integrity_valid ? "#21866e" : "#c34d4d",
                  background: verification.integrity_valid ? "#f5f9f6" : "#fff3f1",
                }}
              >
                {verification.integrity_valid
                  ? <CheckCircle2 size={20} />
                  : <ShieldAlert size={20} />}

                <div>
                  <strong>
                    {verification.integrity_valid
                      ? "Intégrité vérifiée"
                      : "Échec de vérification"}
                  </strong>
                  <p>
                    {verification.message ||
                      (verification.integrity_valid
                        ? "Le hash recalculé correspond à la preuve enregistrée sur la Blockchain."
                        : "La preuve n'a pas pu être validée. Consultez les résultats de vérification.")}
                  </p>
                  <p>
                    Vérification on-chain : {verification.registered ? "Confirmée" : "Non confirmée"}
                    {" · "}
                    Hash identique : {verification.database_hash_matches ? "Oui" : "Non"}
                    {" · "}
                    Identifiant identique : {verification.on_chain_alert_id_matches ? "Oui" : "Non"}
                  </p>
                </div>
              </div>
            )}

            {!selectedRecord.registered && (
              <div className="blockchain-integrity-note">
                <ShieldAlert size={18} />
                <div>
                  <strong>Aucune preuve Blockchain enregistrée</strong>
                  <p>
                    Cette alerte est disponible dans le système IA.
                    Vous pouvez enregistrer son empreinte sur le contrat connecté.
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {!selectedRecord && (
          <p className="blockchain-empty">
            Aucune alerte disponible pour afficher les détails.
          </p>
        )}

      </section>

      <p className="blockchain-disclaimer">
        Réseau : {status?.network || "—"} · Chain ID : {status?.chain_id ?? "—"}
        {" · "}
        Contrat : {status?.contract_address || "Non disponible"}
      </p>

    </div>
  );
}
