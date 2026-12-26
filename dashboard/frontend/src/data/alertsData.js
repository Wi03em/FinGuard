
export const initialTransactions = [
  {
    id: "TX-9421",
    time: "13:59:45",
    amount: 2450,
    type: "Virement",
    score: 96,
    origin: "Tunis (TN) - VPN",
    status: "Bloquée",
    explanation:
      "Score de risque élevé, utilisation d'un VPN et montant inhabituel.",
  },
  {
    id: "TX-9420",
    time: "13:58:12",
    amount: 85,
    type: "Carte en ligne",
    score: 14,
    origin: "Paris (FR)",
    status: "Approuvée",
    explanation:
      "Score de risque faible et comportement considéré comme normal.",
  },
  {
    id: "TX-9419",
    time: "13:57:01",
    amount: 1120,
    type: "Retrait",
    score: 78,
    origin: "Lagos (NG)",
    status: "En revue",
    explanation:
      "Origine inhabituelle et score de risque élevé.",
  },
  {
    id: "TX-9418",
    time: "13:54:20",
    amount: 4800,
    type: "Virement",
    score: 91,
    origin: "Londres (UK) - Proxy",
    status: "Enrayée",
    explanation:
      "Utilisation d'un proxy et montant élevé.",
  },
  {
    id: "TX-9417",
    time: "13:52:11",
    amount: 340,
    type: "Paiement",
    score: 42,
    origin: "Lyon (FR)",
    status: "En revue",
    explanation:
      "Présence de quelques signaux inhabituels.",
  },
];

// Compteurs indicatifs de démonstration.
// Ils ne sont pas calculés à partir des cinq transactions ci-dessus.
export const alertTabCounts = {
  all: 318,
  critical: 42,
  pending: 18,
  processed: 258,
};
