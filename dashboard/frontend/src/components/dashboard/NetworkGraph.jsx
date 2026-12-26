
import { useMemo, useState } from "react";

import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Activity,
} from "lucide-react";

import {
  networkNodes,
  networkEdges,
  riskLabels,
  formatAmount,
} from "../../data/networkData";

import "./NetworkGraph.css";

function GraphEdge({ edge, nodes, selectedNode, onSelect }) {
  const source = nodes.find((node) => node.id === edge.from);
  const target = nodes.find((node) => node.id === edge.to);

  if (!source || !target) return null;

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (!distance) return null;

  const radius = 23;

  const startX = source.x + (dx / distance) * radius;
  const startY = source.y + (dy / distance) * radius;
  const endX = target.x - (dx / distance) * radius;
  const endY = target.y - (dy / distance) * radius;

  const isConnected =
    selectedNode === null ||
    selectedNode === edge.from ||
    selectedNode === edge.to;

  const strokeWidth = Math.min(1.5 + edge.amount / 4500, 5);

  return (
    <g
      className={`graph-edge ${isConnected ? "edge-visible" : "edge-muted"}`}
      onClick={() => onSelect(edge)}
      role="button"
      tabIndex={0}
      aria-label={`Transfert de ${edge.from} vers ${edge.to}, ${formatAmount(edge.amount)}`}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          onSelect(edge);
        }
      }}
    >
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        strokeWidth={strokeWidth}
        markerEnd="url(#network-arrow)"
      />
    </g>
  );
}

export default function NetworkGraph() {
  const [selectedNode, setSelectedNode] = useState("ACC-1001");
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [zoom, setZoom] = useState(1);

  const filteredNodes = useMemo(() => {
    return networkNodes.filter((node) => {
      const matchesSearch = node.id
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesRisk =
        riskFilter === "all" || node.risk === riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [search, riskFilter]);

  const selectedAccount = networkNodes.find(
    (node) => node.id === selectedNode
  );

  const accountEdges = networkEdges.filter(
    (edge) =>
      edge.from === selectedNode || edge.to === selectedNode
  );

  const sentEdges = accountEdges.filter(
    (edge) => edge.from === selectedNode
  );

  const receivedEdges = accountEdges.filter(
    (edge) => edge.to === selectedNode
  );

  const totalSent = sentEdges.reduce(
    (total, edge) => total + edge.amount,
    0
  );

  const totalReceived = receivedEdges.reduce(
    (total, edge) => total + edge.amount,
    0
  );

  const visibleIds = new Set(filteredNodes.map((node) => node.id));

  const visibleEdges = networkEdges.filter(
    (edge) => visibleIds.has(edge.from) && visibleIds.has(edge.to)
  );

  function resetGraph() {
    setSearch("");
    setRiskFilter("all");
    setSelectedNode("ACC-1001");
    setSelectedEdge(null);
    setZoom(1);
  }

  function selectNode(id) {
    setSelectedNode(id);
    setSelectedEdge(null);
  }

  function handleEdgeSelect(edge) {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }

  return (
    <section className="network-dashboard">
      <div className="network-topbar">
        <div>
          <h3>Réseau des comptes bancaires</h3>
          <p>
            Visualisation des relations et des flux financiers entre comptes
          </p>
        </div>

        <span className="network-demo-label">
          <i />
          Données simulées
        </span>
      </div>

      {/* STATISTIQUES */}
      <div className="network-summary">
        <div className="network-stat-card">
          <div className="network-stat-icon stat-icon-blue">
            <Wallet size={19} />
          </div>
          <div>
            <span>Comptes connectés</span>
            <strong>{filteredNodes.length}</strong>
            <small>Comptes visibles</small>
          </div>
        </div>

        <div className="network-stat-card">
          <div className="network-stat-icon stat-icon-green">
            <Activity size={19} />
          </div>
          <div>
            <span>Relations financières</span>
            <strong>{visibleEdges.length}</strong>
            <small>Transferts représentés</small>
          </div>
        </div>

        <div className="network-stat-card">
          <div className="network-stat-icon stat-icon-red">
            <Activity size={19} />
          </div>
          <div>
            <span>Comptes à risque élevé</span>
            <strong>
              {filteredNodes.filter((node) => node.risk === "high").length}
            </strong>
            <small>Selon le score simulé</small>
          </div>
        </div>
      </div>

      {/* ESPACE DE VISUALISATION */}
      <div className="network-workspace">
        <div className="network-visual-card">
          <div className="network-toolbar">
            <div className="network-search">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un compte..."
                aria-label="Rechercher un compte bancaire"
              />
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

            <div className="network-zoom-controls">
              <button
                type="button"
                onClick={() => setZoom((value) => Math.min(value + 0.1, 1.5))}
                title="Zoom avant"
                aria-label="Zoom avant"
              >
                <ZoomIn size={16} />
              </button>

              <button
                type="button"
                onClick={() => setZoom((value) => Math.max(value - 0.1, 0.7))}
                title="Zoom arrière"
                aria-label="Zoom arrière"
              >
                <ZoomOut size={16} />
              </button>

              <button
                type="button"
                onClick={resetGraph}
                title="Réinitialiser le graphe"
                aria-label="Réinitialiser le graphe"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          <div className="network-graph-area">
            <svg
              className="network-svg"
              viewBox="0 0 900 500"
              role="img"
              aria-label="Graphe des relations entre les comptes bancaires"
            >
              <defs>
                <marker
                  id="network-arrow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="3"
                  orient="auto"
                  markerUnits="strokeWidth"
                >
                  <path d="M0,0 L0,6 L6,3 z" fill="#8b9b9a" />
                </marker>
              </defs>

              <g
                transform={`translate(450 250) scale(${zoom}) translate(-450 -250)`}
              >
                {visibleEdges.map((edge, index) => (
                  <GraphEdge
                    key={`${edge.from}-${edge.to}-${index}`}
                    edge={edge}
                    nodes={filteredNodes}
                    selectedNode={selectedNode}
                    onSelect={handleEdgeSelect}
                  />
                ))}

                {filteredNodes.map((node) => {
                  const isSelected = selectedNode === node.id;

                  const isDimmed =
                    selectedNode !== null &&
                    node.id !== selectedNode &&
                    !accountEdges.some(
                      (edge) =>
                        edge.from === node.id || edge.to === node.id
                    );

                  return (
                    <g
                      key={node.id}
                      className={`graph-node ${isDimmed ? "node-muted" : ""}`}
                      transform={`translate(${node.x} ${node.y})`}
                      onClick={() => selectNode(node.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Sélectionner le compte ${node.id}`}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          selectNode(node.id);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle r="31" className="node-selection-ring" />
                      )}

                      <circle
                        r="23"
                        className={`node-circle risk-${node.risk}`}
                      />

                      <text
                        y="4"
                        textAnchor="middle"
                        className="node-wallet-icon"
                      >
                        {node.id.slice(-2)}
                      </text>

                      <text
                        y="43"
                        textAnchor="middle"
                        className="node-label"
                      >
                        {node.id}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {filteredNodes.length === 0 && (
              <div className="network-empty">
                Aucun compte ne correspond à cette recherche.
              </div>
            )}
          </div>

          <div className="network-legend">
            <span className="legend-title">Niveau de risque :</span>
            <span><i className="legend-dot risk-low" /> Faible</span>
            <span><i className="legend-dot risk-medium" /> Moyen</span>
            <span><i className="legend-dot risk-high" /> Élevé</span>
            <span className="legend-line" /> Flux financier
          </div>

          <div className="network-graph-footer">
            <span>
              {filteredNodes.length} compte(s) et {visibleEdges.length} relation(s)
            </span>
            <span>Montants en TND</span>
          </div>
        </div>

        {/* DÉTAILS */}
        <aside className="network-details-card">
          <h4>Détails de la sélection</h4>

          {selectedEdge ? (
            <div className="network-account-details">
              <span className="details-kicker">RELATION FINANCIÈRE</span>

              <div className="edge-detail-flow">
                <span>{selectedEdge.from}</span>
                <ArrowUpRight size={17} />
                <span>{selectedEdge.to}</span>
              </div>

              <div className="network-detail-item">
                <span>Montant transféré</span>
                <strong>{formatAmount(selectedEdge.amount)}</strong>
              </div>

              <div className="network-detail-item">
                <span>Nombre de transactions</span>
                <strong>{selectedEdge.count}</strong>
              </div>

              <button
                className="network-clear-selection"
                type="button"
                onClick={() => setSelectedEdge(null)}
              >
                Fermer les détails
              </button>
            </div>
          ) : selectedAccount ? (
            <div className="network-account-details">
              <div className="account-detail-avatar">
                <Wallet size={23} />
              </div>

              <strong className="account-detail-id">
                {selectedAccount.id}
              </strong>

              <span
                className={`account-risk-badge risk-badge-${selectedAccount.risk}`}
              >
                Risque {riskLabels[selectedAccount.risk]}
              </span>

              <div className="network-detail-item">
                <span>Solde indicatif</span>
                <strong>{selectedAccount.balance}</strong>
              </div>

              <div className="network-detail-item">
                <span>Transactions liées</span>
                <strong>
                  {accountEdges.reduce((sum, edge) => sum + edge.count, 0)}
                </strong>
              </div>

              <div className="network-detail-item">
                <span>Nombre de comptes liés</span>
                <strong>
                  {new Set(
                    accountEdges.map((edge) =>
                      edge.from === selectedAccount.id ? edge.to : edge.from
                    )
                  ).size}
                </strong>
              </div>

              <div className="network-detail-separator" />

              <div className="network-flow-detail">
                <div className="flow-detail-icon sent">
                  <ArrowUpRight size={16} />
                </div>
                <div>
                  <span>Montant envoyé</span>
                  <strong>{formatAmount(totalSent)}</strong>
                </div>
              </div>

              <div className="network-flow-detail">
                <div className="flow-detail-icon received">
                  <ArrowDownLeft size={16} />
                </div>
                <div>
                  <span>Montant reçu</span>
                  <strong>{formatAmount(totalReceived)}</strong>
                </div>
              </div>

              <p className="network-detail-hint">
                Sélectionne une flèche pour consulter les détails d'un transfert.
              </p>
            </div>
          ) : (
            <div className="network-no-selection">
              <Wallet size={27} />
              <p>Sélectionne un compte ou une relation dans le graphe.</p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
