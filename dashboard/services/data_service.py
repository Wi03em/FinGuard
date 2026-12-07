
import pandas as pd


def get_dashboard_metrics():
    """
    Retourne les indicateurs principaux du dashboard.
    Données fictives pour la démonstration.
    """

    return [
        {
            "title": "Transactions / sec",
            "value": "125",
            "delta": "Débit simulé",
            "icon": "⚡"
        },
        {
            "title": "Transactions analysées",
            "value": "24,850",
            "delta": "Données de démonstration",
            "icon": "💳"
        },
        {
            "title": "Alertes ouvertes",
            "value": "38",
            "delta": "À examiner",
            "icon": "🚨"
        },
        {
            "title": "Taux de fraude",
            "value": "2.4 %",
            "delta": "Valeur simulée",
            "icon": "📉"
        },
        {
            "title": "Latence de détection",
            "value": "120 ms",
            "delta": "Latence simulée",
            "icon": "⏱️"
        }
    ]


def get_transactions_chart_data():
    """
    Retourne les données du graphique :
    évolution des transactions et des fraudes.
    """

    data = {
        "time": [
            "08:00", "09:00", "10:00", "11:00",
            "12:00", "13:00", "14:00", "15:00",
            "16:00", "17:00"
        ],
        "transactions": [
            120, 180, 210, 250, 230,
            290, 310, 280, 350, 390
        ],
        "frauds": [
            3, 5, 4, 8, 6, 9, 12, 7, 11, 14
        ]
    }

    return pd.DataFrame(data)


def get_risk_distribution_data():
    """
    Retourne les scores de risque des transactions.
    """

    data = {
        "risk_score": [
            5, 12, 18, 22, 25, 28, 30, 32,
            35, 38, 40, 42, 45, 48, 50, 52,
            55, 58, 60, 62, 65, 68, 70, 72,
            75, 78, 80, 82, 85, 88, 90, 92,
            95, 97, 99, 15, 20, 33, 47, 63,
            76, 84, 91, 10, 27, 54, 69, 87
        ]
    }

    return pd.DataFrame(data)


def get_recent_alerts():
    """
    Retourne quelques alertes fictives récentes.
    """

    data = {
        "Transaction ID": [
            "TXN-1001",
            "TXN-1002",
            "TXN-1003",
            "TXN-1004",
            "TXN-1005"
        ],
        "Montant": [
            8500.00, 12000.00, 4300.00, 15000.00, 6200.00
        ],
        "Score de risque": [
            98, 94, 87, 82, 76
        ],
        "Statut": [
            "En attente",
            "En attente",
            "En cours",
            "En attente",
            "En cours"
        ]
    }

    return pd.DataFrame(data)


def get_component_status():
    """
    Retourne l'état de connexion des composants techniques.
    """

    return {
        "Kafka": "Non connecté",
        "Spark": "Non connecté",
        "Modèle IA": "Non connecté",
        "PostgreSQL": "Non connecté",
        "Blockchain": "Non connecté"
    }
