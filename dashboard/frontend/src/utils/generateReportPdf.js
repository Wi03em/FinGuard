
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
  networkNodes,
  networkEdges,
  riskLabels,
} from "../data/networkData";

import {
  alertTabCounts,
} from "../data/alertsData";

import { blockchainRecords } from "../data/blockchainData";

const COLORS = {
  dark: [25, 54, 48],
  green: [25, 155, 118],
  orange: [229, 165, 60],
  red: [217, 76, 83],
  gray: [105, 119, 114],
  light: [240, 245, 242],
  white: [255, 255, 255],
};

function formatAmount(amount) {
  return `${Number(amount || 0).toLocaleString("fr-FR")} TND`;
}

function addSectionTitle(doc, title, y) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...COLORS.dark);
  doc.text(title, 14, y);

  doc.setDrawColor(...COLORS.green);
  doc.setLineWidth(0.8);
  doc.line(14, y + 3, 283, y + 3);

  return y + 11;
}

function addTable(doc, options) {
  autoTable(doc, {
    startY: options.startY,
    head: options.head,
    body: options.body,
    theme: "grid",
    margin: { left: 14, right: 14 },
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.5,
      textColor: COLORS.dark,
      lineColor: [220, 228, 223],
      lineWidth: 0.15,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: COLORS.dark,
      textColor: COLORS.white,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [246, 249, 247],
    },
    ...options.settings,
  });

  return doc.lastAutoTable.finalY + 10;
}

function addNewSectionPage(doc, title) {
  doc.addPage();
  return addSectionTitle(doc, title, 20);
}

function calculateAccountStats(accountId) {
  const outgoing = networkEdges.filter((edge) => edge.from === accountId);
  const incoming = networkEdges.filter((edge) => edge.to === accountId);

  return {
    sent: outgoing.reduce((sum, edge) => sum + edge.amount, 0),
    received: incoming.reduce((sum, edge) => sum + edge.amount, 0),
    outgoingCount: outgoing.length,
    incomingCount: incoming.length,
  };
}

function addPageFooters(doc) {
  const pageCount = doc.internal.getNumberOfPages();

  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);

    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setDrawColor(220, 228, 223);
    doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.gray);

    doc.text("FinGuard AI - Rapport de démonstration", 14, pageHeight - 7);
    doc.text(
      `Page ${page} / ${pageCount}`,
      pageWidth - 14,
      pageHeight - 7,
      { align: "right" }
    );
  }
}

export function generateReportPdf({
  metrics = [],
  transactions = [],
}) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const reportDate = new Date().toLocaleString("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  });

  // --------------------------------------------------
  // 1. PAGE DE COUVERTURE
  // --------------------------------------------------

  doc.setFillColor(...COLORS.dark);
  doc.rect(0, 0, 297, 210, "F");

  doc.setFillColor(...COLORS.green);
  doc.circle(260, 35, 48, "F");

  doc.setFillColor(...COLORS.orange);
  doc.circle(280, 180, 35, "F");

  doc.setTextColor(...COLORS.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.text("FinGuard AI", 20, 65);

  doc.setFontSize(21);
  doc.text("Rapport de surveillance", 20, 88);
  doc.text("et de détection de fraude", 20, 99);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(
    "Synthèse des comptes, alertes, relations et enregistrements",
    20,
    116
  );

  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.4);
  doc.line(20, 130, 145, 130);

  doc.setFontSize(11);
  doc.text(`Date de génération : ${reportDate}`, 20, 144);
  doc.text("Environnement : Mode démonstration", 20, 153);
  doc.text("Nature des données : Données simulées", 20, 162);

  doc.setFontSize(9);
  doc.setTextColor(210, 225, 217);
  doc.text(
    "Document informatif - Ne représente pas un audit bancaire réel.",
    20,
    190
  );

  // --------------------------------------------------
  // 2. VUE D'ENSEMBLE
  // --------------------------------------------------

  let y = addNewSectionPage(doc, "1. Vue d'ensemble");

  const metricRows = metrics.map((metric) => [
    metric.label || metric.title || "Indicateur",
    String(metric.value ?? "-"),
    metric.subtitle || metric.description || "-",
  ]);

  if (metricRows.length > 0) {
    y = addTable(doc, {
      startY: y,
      head: [["Indicateur", "Valeur", "Description"]],
      body: metricRows,
    });
  }

  y += 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.dark);
  doc.text("Résumé des données", 14, y);

  y += 7;

  const overviewRows = [
    ["Comptes analysés", String(networkNodes.length)],
    ["Relations réseau", String(networkEdges.length)],
    ["Alertes visibles", String(transactions.length)],
    ["Enregistrements blockchain illustratifs", String(blockchainRecords.length)],
  ];

  addTable(doc, {
    startY: y,
    head: [["Élément", "Nombre"]],
    body: overviewRows,
    settings: {
      tableWidth: 130,
    },
  });

  // --------------------------------------------------
  // 3. COMPTES
  // --------------------------------------------------

  y = addNewSectionPage(doc, "2. Analyse des comptes");

  const accountRows = networkNodes.map((account) => {
    const stats = calculateAccountStats(account.id);

    return [
      account.id,
      account.city,
      account.risk ? riskLabels[account.risk] || account.risk : "-",
      account.balance,
      String(account.transactions),
      formatAmount(stats.sent),
      formatAmount(stats.received),
      `${stats.outgoingCount} / ${stats.incomingCount}`,
    ];
  });

  addTable(doc, {
    startY: y,
    head: [[
      "Identifiant",
      "Ville",
      "Risque",
      "Solde",
      "Transactions",
      "Montant envoyé",
      "Montant reçu",
      "Relations sortantes / entrantes",
    ]],
    body: accountRows,
  });

  // --------------------------------------------------
  // 4. RELATIONS DU RÉSEAU
  // --------------------------------------------------

  y = addNewSectionPage(doc, "3. Analyse du réseau");

  const edgeRows = networkEdges.map((edge, index) => [
    String(index + 1),
    edge.from,
    edge.to,
    formatAmount(edge.amount),
    String(edge.count),
  ]);

  addTable(doc, {
    startY: y,
    head: [[
      "N°",
      "Compte source",
      "Compte destination",
      "Montant",
      "Nombre de transactions",
    ]],
    body: edgeRows,
  });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.gray);
  doc.text(
    "Les villes et coordonnées géographiques associées aux comptes sont illustratives. Elles ne représentent pas des positions GPS réelles.",
    14,
    Math.min(doc.lastAutoTable.finalY + 5, 190)
  );

  // --------------------------------------------------
  // 5. ALERTES
  // --------------------------------------------------

  y = addNewSectionPage(doc, "4. Alertes et transactions surveillées");

  const alertRows = transactions.map((transaction) => [
    transaction.id,
    transaction.time || "-",
    transaction.type || "-",
    formatAmount(transaction.amount),
    `${transaction.score ?? "-"} / 100`,
    transaction.origin || "-",
    transaction.status || "-",
    transaction.explanation || "-",
  ]);

  addTable(doc, {
    startY: y,
    head: [[
      "Identifiant",
      "Heure",
      "Type",
      "Montant",
      "Score",
      "Origine",
      "Statut",
      "Explication",
    ]],
    body: alertRows,
    settings: {
      styles: {
        fontSize: 7,
        cellPadding: 2,
      },
      columnStyles: {
        7: { cellWidth: 65 },
      },
    },
  });

  y = doc.lastAutoTable.finalY + 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.dark);
  doc.text("Compteurs indicatifs des alertes", 14, y);

  y += 5;

  addTable(doc, {
    startY: y,
    head: [["Toutes", "Critiques", "En attente", "Traitées"]],
    body: [[
      String(alertTabCounts.all),
      String(alertTabCounts.critical),
      String(alertTabCounts.pending),
      String(alertTabCounts.processed),
    ]],
    settings: {
      tableWidth: 180,
    },
  });

  // --------------------------------------------------
  // 6. BLOCKCHAIN
  // --------------------------------------------------

  y = addNewSectionPage(doc, "5. Registre blockchain illustratif");

  const blockchainRows = blockchainRecords.map((record) => [
    record.id,
    String(record.block),
    record.from,
    record.to,
    formatAmount(record.amount),
    `${record.risk} / 100`,
    record.status,
    record.type,
  ]);

  addTable(doc, {
    startY: y,
    head: [[
      "Transaction",
      "Bloc",
      "Source",
      "Destination",
      "Montant",
      "Risque",
      "Statut",
      "Type",
    ]],
    body: blockchainRows,
  });

  y = doc.lastAutoTable.finalY + 5;

  const hashRows = blockchainRecords.map((record) => [
    record.id,
    record.hash,
    record.previousHash,
    record.date,
  ]);

  addTable(doc, {
    startY: y,
    head: [[
      "Transaction",
      "Hash",
      "Hash précédent",
      "Date",
    ]],
    body: hashRows,
    settings: {
      styles: {
        fontSize: 7,
      },
    },
  });

  // --------------------------------------------------
  // 7. LIMITES ET PÉRIMÈTRE
  // --------------------------------------------------

  y = addNewSectionPage(doc, "6. Périmètre et limites du rapport");

  const notes = [
    "Ce rapport est généré à partir des données actuellement présentes dans l'interface de démonstration.",
    "Les comptes, alertes, relations et enregistrements blockchain présentés sont des données simulées.",
    "Les compteurs d'alertes sont indicatifs et ne sont pas calculés à partir des seules alertes visibles.",
    "Les données du registre blockchain sont illustratives et ne constituent pas une preuve de transaction sur une blockchain réelle.",
    "Les relations du réseau et les enregistrements blockchain sont deux jeux de données distincts.",
    "Les coordonnées géographiques correspondent à des emplacements de villes utilisés pour la visualisation, et non à la géolocalisation réelle des comptes.",
    "Les performances du modèle et les résultats de démonstration ne garantissent pas les performances en environnement de production.",
  ];

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.dark);

  notes.forEach((note, index) => {
    const lines = doc.splitTextToSize(note, 255);

    doc.text(`${index + 1}.`, 16, y);
    doc.text(lines, 23, y);

    y += lines.length * 5 + 7;
  });

  // --------------------------------------------------
  // 8. PIEDS DE PAGE ET TÉLÉCHARGEMENT
  // --------------------------------------------------

  addPageFooters(doc);

  const dateForFilename = new Date()
    .toISOString()
    .slice(0, 10);

  doc.save(`FinGuard_AI_Rapport_${dateForFilename}.pdf`);
}
