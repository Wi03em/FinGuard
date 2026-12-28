
import streamlit as st
import pandas as pd
from datetime import datetime

# -----------------------------
# CONFIGURATION
# -----------------------------
st.set_page_config(
    page_title="Administration | FinGuard",
    layout="wide"
)

# -----------------------------
# STYLE
# -----------------------------
st.markdown("""
<style>
.stApp {
    background-color: #F3F6FA;
}

h1, h2, h3 {
    color: #102F4F;
}

.admin-card {
    background-color: white;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
    padding: 18px;
}
</style>
""", unsafe_allow_html=True)

# -----------------------------
# HEADER
# -----------------------------
st.title("Administration du système")

st.markdown(
    "Configuration, supervision et gestion de la plateforme FinGuard."
)

st.divider()

# -----------------------------
# SYSTEM INFORMATION
# -----------------------------
st.subheader("Informations générales")

col1, col2, col3 = st.columns(3)

col1.metric("Plateforme", "FinGuard")
col2.metric("Version", "1.0.0")
col3.metric("Environnement", "Développement")

st.divider()

# -----------------------------
# COMPONENT STATUS
# -----------------------------
st.subheader("État des composants")

components = pd.DataFrame([
    {
        "Composant": "Apache Kafka",
        "Fonction": "Streaming des transactions",
        "État": "Non connecté"
    },
    {
        "Composant": "Apache Spark",
        "Fonction": "Traitement des données",
        "État": "Non connecté"
    },
    {
        "Composant": "Modèle IA",
        "Fonction": "Détection de fraude",
        "État": "Non connecté"
    },
    {
        "Composant": "PostgreSQL",
        "Fonction": "Stockage des données",
        "État": "Non connecté"
    },
    {
        "Composant": "Blockchain",
        "Fonction": "Traçabilité des transactions",
        "État": "Simulation"
    }
])

st.dataframe(
    components,
    width="stretch",
    hide_index=True
)

st.caption(
    "Les composants affichés ne sont pas encore connectés aux services réels."
)

st.divider()

# -----------------------------
# DETECTION SETTINGS
# -----------------------------
st.subheader("Paramètres de détection")

if "risk_threshold" not in st.session_state:
    st.session_state.risk_threshold = 70

if "alerts_enabled" not in st.session_state:
    st.session_state.alerts_enabled = True

if "notifications_enabled" not in st.session_state:
    st.session_state.notifications_enabled = True

with st.container(border=True):

    st.markdown("**Seuil de détection des fraudes**")

    threshold = st.slider(
        "Score minimum de risque",
        min_value=0,
        max_value=100,
        value=st.session_state.risk_threshold
    )

    st.session_state.risk_threshold = threshold

    st.caption(
        f"Les transactions ayant un score supérieur ou égal à "
        f"{threshold} seront considérées comme suspectes."
    )

with st.container(border=True):

    st.markdown("**Gestion des alertes**")

    st.session_state.alerts_enabled = st.toggle(
        "Activer la surveillance des alertes",
        value=st.session_state.alerts_enabled
    )

    st.session_state.notifications_enabled = st.toggle(
        "Activer les notifications",
        value=st.session_state.notifications_enabled
    )

st.divider()

# -----------------------------
# USER MANAGEMENT
# -----------------------------
st.subheader("Gestion des utilisateurs")

users = pd.DataFrame([
    {
        "Nom": "Administrateur",
        "Rôle": "Admin",
        "Statut": "Actif"
    },
    {
        "Nom": "Analyste 01",
        "Rôle": "Analyste",
        "Statut": "Actif"
    },
    {
        "Nom": "Analyste 02",
        "Rôle": "Analyste",
        "Statut": "Actif"
    }
])

st.dataframe(
    users,
    width="stretch",
    hide_index=True
)

st.info(
    "La gestion réelle des comptes et des permissions sera ajoutée "
    "lors de l'intégration du système d'authentification."
)

st.divider()

# -----------------------------
# SAVE SETTINGS
# -----------------------------
st.subheader("Enregistrer la configuration")

if st.button("Enregistrer les paramètres", width="stretch"):

    st.success(
        "Paramètres enregistrés dans la session actuelle."
    )

# -----------------------------
# SYSTEM LOG
# -----------------------------
st.divider()

st.subheader("Journal d'administration")

logs = pd.DataFrame([
    {
        "Date": datetime.now().strftime("%d/%m/%Y %H:%M"),
        "Événement": "Ouverture de la page Administration",
        "Utilisateur": "Administrateur"
    },
    {
        "Date": datetime.now().strftime("%d/%m/%Y %H:%M"),
        "Événement": "Consultation des composants système",
        "Utilisateur": "Administrateur"
    }
])

st.dataframe(
    logs,
    width="stretch",
    hide_index=True
)

# -----------------------------
# FOOTER
# -----------------------------
st.divider()

st.caption(
    "FinGuard © 2026 — Interface d'administration."
)
