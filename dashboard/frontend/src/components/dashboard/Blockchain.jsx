
import { useState } from "react";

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
} from "lucide-react";

import { blockchainRecords } from "../../data/blockchainData";

import "./Blockchain.css";

function formatAmount(amount) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " TND";
}

function getRiskInfo(score) {
  if (score >= 75) {
    return {
      label: "Risque élevé",
      color: "high",
      description: "Comportement fortement suspect",
    };
  }

  if (score >= 40) {
    return {
      label: "Risque moyen",
      color: "medium",
      description: "Transaction nécessitant une surveillance",
    };
  }

  return {
    label: "Risque faible",
    color: "low",
    description: "Comportement considéré comme normal",
  };
}

export default function Blockchain() {
  const [selectedRecordId, setSelectedRecordId] = useState(
    blockchainRecords[0].id
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const selectedRecord =
    blockchainRecords.find(
      (record) => record.id === selectedRecordId
    ) || blockchainRecords[0];

  const filteredRecords = blockchainRecords.filter((record) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      record.id.toLowerCase().includes(searchValue) ||
      record.from.toLowerCase().includes(searchValue) ||
      record.to.toLowerCase().includes(searchValue);

    // Les statuts centralisés sont en français.
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "confirmed" &&
        record.status === "Confirmée") ||
      (statusFilter === "pending" &&
        record.status === "En attente");

    return matchesSearch && matchesStatus;
  });

  const riskInfo = getRiskInfo(selectedRecord.risk);

  const confirmedCount = blockchainRecords.filter(
    (record) => record.status === "Confirmée"
  ).length;

  const highRiskCount = blockchainRecords.filter(
    (record) => record.risk >= 75
  ).length;

  return (
    <section className="blockchain-page">

      {/* EN-TÊTE */}

      <div className="blockchain-heading">
        <div>
          <p className="eyebrow">FINGUARD AI / BLOCKCHAIN</p>

          <h2>Registre & preuves de fraude</h2>

          <p className="blockchain-description">
            Consultez les transactions enregistrées et analysez leur
            niveau de risque de fraude.
          </p>
        </div>

        <div className="blockchain-network-status">
          <span className="blockchain-status-dot" />
          Environnement de démonstration
        </div>
      </div>

      {/* INDICATEURS */}

      <div className="blockchain-overview">

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon">
            <Blocks size={19} />
          </div>

          <div>
            <span>Transactions enregistrées</span>
            <strong>{blockchainRecords.length}</strong>
          </div>
        </div>

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon success">
            <CheckCircle2 size={19} />
          </div>

          <div>
            <span>Blocs confirmés</span>
            <strong>{confirmedCount}</strong>
          </div>
        </div>

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon danger">
            <ShieldAlert size={19} />
          </div>

          <div>
            <span>Transactions à risque élevé</span>
            <strong>{highRiskCount}</strong>
          </div>
        </div>

        <div className="blockchain-kpi">
          <div className="blockchain-kpi-icon">
            <Fingerprint size={19} />
          </div>

          <div>
            <span>Dernier bloc</span>
            <strong>
              {Math.max(
                ...blockchainRecords.map((record) => record.block)
              ).toLocaleString("fr-FR")}
            </strong>
          </div>
        </div>

      </div>

      {/* CONTENU PRINCIPAL */}

      <div className="blockchain-main-grid">

        {/* REGISTRE */}

        <div className="blockchain-card blockchain-ledger">

          <div className="blockchain-card-heading">
            <div className="blockchain-card-title">
              <div className="blockchain-card-icon">
                <Blocks size={19} />
              </div>

              <div>
                <h3>Registre Blockchain</h3>
                <p>Historique des transactions et preuves</p>
              </div>
            </div>

            <span className="ledger-record-count">
              {blockchainRecords.length} entrées
            </span>
          </div>

          <div className="blockchain-filters">

            <div className="blockchain-search">
              <Search size={16} />

              <input
                type="text"
                placeholder="Rechercher une transaction..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filtrer par statut"
            >
              <option value="all">Tous les statuts</option>
              <option value="confirmed">Confirmées</option>
              <option value="pending">En attente</option>
            </select>

          </div>

          <div className="blockchain-table-wrapper">
            <table className="blockchain-table">

              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Bloc</th>
                  <th>Montant</th>
                  <th>Risque</th>
                  <th>Statut</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => {
                  const recordRisk = getRiskInfo(record.risk);

                  return (
                    <tr
                      key={record.id}
                      className={
                        selectedRecordId === record.id
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        setSelectedRecordId(record.id)
                      }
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
                        #{record.block}
                      </td>

                      <td className="ledger-amount">
                        {formatAmount(record.amount)}
                      </td>

                      <td>
                        <span
                          className={`ledger-risk ${recordRisk.color}`}
                        >
                          {record.risk}%
                        </span>
                      </td>

                      <td>
                        <span
                          className={`ledger-status ${
                            record.status === "Confirmée"
                              ? "confirmed"
                              : "pending"
                          }`}
                        >
                          <span />

                          {record.status === "Confirmée"
                            ? "Confirmée"
                            : "En attente"}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="5" className="blockchain-empty">
                      Aucune transaction trouvée.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          <p className="blockchain-table-hint">
            Sélectionnez une transaction pour consulter sa preuve et son score.
          </p>

        </div>

        {/* CARTE DU SCORE DE RISQUE */}

        <div className="blockchain-card blockchain-risk-card">

          <div className="blockchain-card-heading">
            <div className="blockchain-card-title">
              <div className="blockchain-card-icon risk-icon">
                <ShieldAlert size={19} />
              </div>

              <div>
                <h3>Score de risque</h3>
                <p>Évaluation de la transaction sélectionnée</p>
              </div>
            </div>
          </div>

          <div className="risk-selected-transaction">
            <span>TRANSACTION ANALYSÉE</span>
            <strong>{selectedRecord.id}</strong>

            <p>
              {selectedRecord.from} → {selectedRecord.to}
            </p>
          </div>

          <div className={`risk-score-display ${riskInfo.color}`}>
            <div className="risk-score-circle">

              <svg viewBox="0 0 180 180">
                <circle
                  className="risk-circle-background"
                  cx="90"
                  cy="90"
                  r="76"
                />

                <circle
                  className="risk-circle-progress"
                  cx="90"
                  cy="90"
                  r="76"
                  style={{
                    strokeDasharray: `${
                      (selectedRecord.risk / 100) * 477.5
                    } 477.5`,
                  }}
                />
              </svg>

              <div className="risk-score-value">
                <strong>{selectedRecord.risk}</strong>
                <span>/ 100</span>
              </div>

            </div>

            <span className={`risk-score-label ${riskInfo.color}`}>
              {riskInfo.label}
            </span>

            <p>{riskInfo.description}</p>
          </div>

          <div className="risk-score-scale">

            <div>
              <span className="scale-dot low" />
              <span>Faible</span>
              <strong>0–39</strong>
            </div>

            <div>
              <span className="scale-dot medium" />
              <span>Moyen</span>
              <strong>40–74</strong>
            </div>

            <div>
              <span className="scale-dot high" />
              <span>Élevé</span>
              <strong>75–100</strong>
            </div>

          </div>

          <div className="risk-amount-info">
            <span>Montant de la transaction</span>
            <strong>{formatAmount(selectedRecord.amount)}</strong>
          </div>

          <div className="risk-model-note">
            <Activity size={15} />

            <span>
              Score de démonstration. Il sera remplacé par le score
              réel du modèle ML connecté au backend.
            </span>
          </div>

        </div>

      </div>

      {/* DÉTAIL DE LA PREUVE */}

      <div className="blockchain-card blockchain-proof-card">

        <div className="blockchain-card-heading">
          <div className="blockchain-card-title">
            <div className="blockchain-card-icon">
              <Fingerprint size={19} />
            </div>

            <div>
              <h3>Détails de la preuve cryptographique</h3>
              <p>
                Informations du bloc associé à la transaction sélectionnée
              </p>
            </div>
          </div>

          <span
            className={`ledger-status ${
              selectedRecord.status === "Confirmée"
                ? "confirmed"
                : "pending"
            }`}
          >
            <span />

            {selectedRecord.status === "Confirmée"
              ? "Confirmée"
              : "En attente"}
          </span>
        </div>

        <div className="proof-details-grid">

          <div className="proof-detail">
            <span>Identifiant de transaction</span>
            <strong>{selectedRecord.id}</strong>
          </div>

          <div className="proof-detail">
            <span>Numéro du bloc</span>
            <strong>#{selectedRecord.block}</strong>
          </div>

          <div className="proof-detail">
            <span>
              <Clock3 size={14} />
              Date d'enregistrement
            </span>

            <strong>{selectedRecord.date}</strong>
          </div>

          <div className="proof-detail">
            <span>Type de transaction</span>
            <strong>{selectedRecord.type}</strong>
          </div>

          <div className="proof-detail proof-hash">
            <span>
              <Hash size={14} />
              Hash du bloc
            </span>

            <strong>{selectedRecord.hash}</strong>
          </div>

          <div className="proof-detail proof-hash">
            <span>
              <Hash size={14} />
              Hash du bloc précédent
            </span>

            <strong>{selectedRecord.previousHash}</strong>
          </div>

        </div>

        <div className="blockchain-integrity-note">
          <ShieldCheck size={18} />

          <div>
            <strong>Structure de preuve illustrative</strong>

            <p>
              Les hashes affichés sont fictifs. Leur intégrité
              cryptographique n'a pas encore été vérifiée sur une blockchain réelle.
            </p>
          </div>
        </div>

      </div>

      <p className="blockchain-disclaimer">
        FinGuard AI — Registre et scores de démonstration. Aucune transaction
        bancaire réelle n'est enregistrée dans cette interface.
      </p>

    </section>
  );
}
