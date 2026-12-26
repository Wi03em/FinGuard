
import { useEffect, useMemo, useState } from "react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Tooltip,
  useMap,
} from "react-leaflet";

import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MapPin,
  Wallet,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";

import {
  networkNodes,
  networkEdges,
  riskColors,
  riskLabels,
  formatAmount,
} from "../../data/networkData";

import "leaflet/dist/leaflet.css";
import "./GeographicMap.css";

/* =====================================================
   MAP ZOOM CONTROLLER
===================================================== */

function MapZoomController({ zoom }) {
  const map = useMap();

  useEffect(() => {
    map.setZoom(zoom);
    map.invalidateSize();
  }, [map, zoom]);

  return null;
}

/* =====================================================
   FINANCIAL MAP
===================================================== */

function FinancialMap({
  nodes,
  edges,
  selectedNode,
  selectedEdge,
  onSelectNode,
  onSelectEdge,
  zoom,
}) {
  return (
    <MapContainer
      center={[34.8, 9.8]}
      zoom={zoom}
      minZoom={5}
      maxZoom={12}
      scrollWheelZoom
      className="financial-leaflet-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapZoomController zoom={zoom} />

      {/* RELATIONS FINANCIÈRES */}
      {edges.map((edge, index) => {
        const source = nodes.find((node) => node.id === edge.from);
        const target = nodes.find((node) => node.id === edge.to);

        if (!source || !target) return null;

        const isSelected =
          selectedEdge &&
          selectedEdge.from === edge.from &&
          selectedEdge.to === edge.to &&
          selectedEdge.amount === edge.amount;

        return (
          <Polyline
            key={`${edge.from}-${edge.to}-${index}`}
            positions={[
              [source.lat, source.lng],
              [target.lat, target.lng],
            ]}
            pathOptions={{
              color: isSelected ? "#16866f" : "#80938b",
              weight: isSelected
                ? 5
                : Math.min(2 + edge.amount / 5000, 5),
              opacity: isSelected ? 0.95 : 0.55,
            }}
            eventHandlers={{
              click: () => onSelectEdge(edge),
            }}
          >
            <Tooltip sticky>
              <strong>
                {edge.from} → {edge.to}
              </strong>
              <br />
              {formatAmount(edge.amount)}
            </Tooltip>
          </Polyline>
        );
      })}

      {/* COMPTES */}
      {nodes.map((node) => (
        <CircleMarker
          key={node.id}
          center={[node.lat, node.lng]}
          radius={selectedNode === node.id ? 12 : 9}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: riskColors[node.risk],
            fillOpacity: 0.95,
          }}
          eventHandlers={{
            click: () => onSelectNode(node.id),
          }}
        >
          <Tooltip>
            <strong>{node.id}</strong>
            <br />
            {node.city}
            <br />
            Risque {riskLabels[node.risk]}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}

/* =====================================================
   GEOGRAPHIC MAP DASHBOARD
===================================================== */

export default function GeographicMap() {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [selectedNode, setSelectedNode] = useState("ACC-1001");
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [zoom, setZoom] = useState(7);

  /* FILTRAGE DES COMPTES */
  const filteredNodes = useMemo(() => {
    return networkNodes.filter((node) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        node.id.toLowerCase().includes(searchValue) ||
        node.city.toLowerCase().includes(searchValue);

      const matchesRisk =
        riskFilter === "all" || node.risk === riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [search, riskFilter]);

  /* RELATIONS ENTRE LES COMPTES VISIBLES */
  const visibleIds = new Set(
    filteredNodes.map((node) => node.id)
  );

  const visibleEdges = networkEdges.filter(
    (edge) =>
      visibleIds.has(edge.from) &&
      visibleIds.has(edge.to)
  );

  /* COMPTE SÉLECTIONNÉ */
  const selectedAccount = networkNodes.find(
    (node) => node.id === selectedNode
  );

  /* RELATIONS DU COMPTE SÉLECTIONNÉ */
  const accountEdges = networkEdges.filter(
    (edge) =>
      edge.from === selectedNode ||
      edge.to === selectedNode
  );

  const totalSent = accountEdges
    .filter((edge) => edge.from === selectedNode)
    .reduce((sum, edge) => sum + edge.amount, 0);

  const totalReceived = accountEdges
    .filter((edge) => edge.to === selectedNode)
    .reduce((sum, edge) => sum + edge.amount, 0);

  /* RÉINITIALISATION */
  function resetMap() {
    setSearch("");
    setRiskFilter("all");
    setSelectedNode("ACC-1001");
    setSelectedEdge(null);
    setZoom(7);
  }

  /* SÉLECTION D'UN COMPTE */
  function selectNode(id) {
    setSelectedNode(id);
    setSelectedEdge(null);
  }

  /* SÉLECTION D'UNE RELATION */
  function selectEdge(edge) {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }

  return (
    <section className="geo-dashboard">
      {/* EN-TÊTE */}
      <div className="geo-topbar">
        <div>
          <h3>Répartition géographique des comptes</h3>
          <p>
            Visualisation des comptes et des flux financiers par région
          </p>
        </div>

        <span className="geo-demo-label">
          <i />
          Localisations simulées
        </span>
      </div>

      {/* STATISTIQUES */}
      <div className="geo-summary">
        <div className="geo-stat-card">
          <div className="geo-stat-icon geo-icon-blue">
            <MapPin size={19} />
          </div>

          <div>
            <span>Comptes localisés</span>
            <strong>{filteredNodes.length}</strong>
            <small>Villes représentées</small>
          </div>
        </div>

        <div className="geo-stat-card">
          <div className="geo-stat-icon geo-icon-green">
            <Activity size={19} />
          </div>

          <div>
            <span>Flux représentés</span>
            <strong>{visibleEdges.length}</strong>
            <small>Relations entre comptes</small>
          </div>
        </div>

        <div className="geo-stat-card">
          <div className="geo-stat-icon geo-icon-red">
            <Wallet size={19} />
          </div>

          <div>
            <span>Comptes à risque élevé</span>
            <strong>
              {
                filteredNodes.filter(
                  (node) => node.risk === "high"
                ).length
              }
            </strong>
            <small>Selon le score simulé</small>
          </div>
        </div>
      </div>

      {/* ESPACE DE TRAVAIL */}
      <div className="geo-workspace">
        {/* CARTE */}
        <div className="geo-visual-card">
          {/* BARRE D'OUTILS */}
          <div className="geo-toolbar">
            <div className="geo-search">
              <Search size={15} />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un compte ou une ville..."
                aria-label="Rechercher un compte ou une ville"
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

            <div className="geo-zoom-controls">
              <button
                type="button"
                onClick={() =>
                  setZoom((value) => Math.min(value + 1, 10))
                }
                aria-label="Zoom avant"
                title="Zoom avant"
              >
                <ZoomIn size={16} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setZoom((value) => Math.max(value - 1, 5))
                }
                aria-label="Zoom arrière"
                title="Zoom arrière"
              >
                <ZoomOut size={16} />
              </button>

              <button
                type="button"
                onClick={resetMap}
                aria-label="Réinitialiser la carte"
                title="Réinitialiser la carte"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          {/* CARTE LEAFLET */}
          <div className="geo-map-wrapper">
            <FinancialMap
              nodes={filteredNodes}
              edges={visibleEdges}
              selectedNode={selectedNode}
              selectedEdge={selectedEdge}
              onSelectNode={selectNode}
              onSelectEdge={selectEdge}
              zoom={zoom}
            />

            {filteredNodes.length === 0 && (
              <div className="geo-empty">
                Aucun compte ne correspond à cette recherche.
              </div>
            )}
          </div>

          {/* LÉGENDE */}
          <div className="geo-legend">
            <span className="geo-legend-title">
              Niveau de risque :
            </span>

            <span>
              <i className="geo-dot geo-low" />
              Faible
            </span>

            <span>
              <i className="geo-dot geo-medium" />
              Moyen
            </span>

            <span>
              <i className="geo-dot geo-high" />
              Élevé
            </span>

            <span>
              <i className="geo-line" />
              Flux financier
            </span>
          </div>

          {/* PIED DE CARTE */}
          <div className="geo-footer">
            <span>
              {filteredNodes.length} compte(s) · {visibleEdges.length} relation(s)
            </span>

            <span>Carte de Tunisie · Montants en TND</span>
          </div>
        </div>

        {/* PANNEAU DE DÉTAILS */}
        <aside className="geo-details-card">
          <h4>Détails de la sélection</h4>

          {selectedEdge ? (
            <div className="geo-account-details">
              <span className="geo-details-kicker">
                RELATION FINANCIÈRE
              </span>

              <div className="geo-edge-flow">
                <span>{selectedEdge.from}</span>
                <ArrowUpRight size={17} />
                <span>{selectedEdge.to}</span>
              </div>

              <div className="geo-detail-item">
                <span>Montant transféré</span>
                <strong>
                  {formatAmount(selectedEdge.amount)}
                </strong>
              </div>

              <div className="geo-detail-item">
                <span>Nombre de transactions</span>
                <strong>{selectedEdge.count}</strong>
              </div>

              <button
                className="geo-clear-selection"
                type="button"
                onClick={() => setSelectedEdge(null)}
              >
                Fermer les détails
              </button>
            </div>
          ) : selectedAccount ? (
            <div className="geo-account-details">
              <div className="geo-avatar">
                <MapPin size={23} />
              </div>

              <strong className="geo-account-id">
                {selectedAccount.id}
              </strong>

              <span
                className={`geo-risk-badge geo-risk-${selectedAccount.risk}`}
              >
                Risque {riskLabels[selectedAccount.risk]}
              </span>

              <div className="geo-detail-location">
                <MapPin size={15} />
                <strong>{selectedAccount.city}, Tunisie</strong>
              </div>

              <div className="geo-detail-item">
                <span>Solde indicatif</span>
                <strong>{selectedAccount.balance}</strong>
              </div>

              <div className="geo-detail-item">
                <span>Transactions liées</span>
                <strong>
                  {accountEdges.reduce(
                    (sum, edge) => sum + edge.count,
                    0
                  )}
                </strong>
              </div>

              <div className="geo-detail-item">
                <span>Comptes liés</span>
                <strong>
                  {
                    new Set(
                      accountEdges.map((edge) =>
                        edge.from === selectedAccount.id
                          ? edge.to
                          : edge.from
                      )
                    ).size
                  }
                </strong>
              </div>

              <div className="geo-detail-separator" />

              <div className="geo-flow-detail">
                <div className="geo-flow-icon sent">
                  <ArrowUpRight size={16} />
                </div>

                <div>
                  <span>Montant envoyé</span>
                  <strong>{formatAmount(totalSent)}</strong>
                </div>
              </div>

              <div className="geo-flow-detail">
                <div className="geo-flow-icon received">
                  <ArrowDownLeft size={16} />
                </div>

                <div>
                  <span>Montant reçu</span>
                  <strong>{formatAmount(totalReceived)}</strong>
                </div>
              </div>

              <p className="geo-detail-hint">
                Sélectionne un marqueur ou une ligne sur la carte pour
                consulter les détails.
              </p>
            </div>
          ) : (
            <div className="geo-no-selection">
              <MapPin size={27} />
              <p>
                Sélectionne un compte ou un flux sur la carte.
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
