
import streamlit as st
import pandas as pd

st.set_page_config(
    page_title="Alertes | FinGuard",
    page_icon="🚨",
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

.alert-card {
    background-color: white;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
    padding: 18px;
    margin-bottom: 12px;
}

div[data-testid="stMetric"] {
    background-color: white;
    border: 1px solid #E2E8F0;
    padding: 15px;
    border-radius: 10px;
}
</style>
""", unsafe_allow_html=True)

# -----------------------------
# HEADER
# -----------------------------
st.title("Centre des alertes")
st.markdown(
    "Surveillance et gestion des transactions financières suspectes."
)

st.divider()

# -----------------------------
# SIMULATED DATA
# -----------------------------
data = [
    {"ID": "TXN001", "Montant": 12500, "Type": "TRANSFER",
     "Risque": 98, "Statut": "Critique", "Heure": "10:42"},
    {"ID": "TXN002", "Montant": 8500, "Type": "CASH_OUT",
     "Risque": 91, "Statut": "Critique", "Heure": "10:38"},
    {"ID": "TXN003", "Montant": 3200, "Type": "PAYMENT",
     "Risque": 78, "Statut": "Élevé", "Heure": "10:25"},
    {"ID": "TXN004", "Montant": 7200, "Type": "TRANSFER",
     "Risque": 65, "Statut": "Élevé", "Heure": "10:15"},
    {"ID": "TXN005", "Montant": 950, "Type": "CASH_OUT",
     "Risque": 42, "Statut": "Moyen", "Heure": "09:58"},
    {"ID": "TXN006", "Montant": 15000, "Type": "TRANSFER",
     "Risque": 99, "Statut": "Critique", "Heure": "09:45"},
]

df = pd.DataFrame(data)

# -----------------------------
# KPI
# -----------------------------
col1, col2, col3, col4 = st.columns(4)

col1.metric("Total des alertes", len(df))
col2.metric("Critiques", len(df[df["Statut"] == "Critique"]))
col3.metric("Élevées", len(df[df["Statut"] == "Élevé"]))
col4.metric("Risque moyen", f'{df["Risque"].mean():.1f}/100')

st.divider()

# -----------------------------
# FILTERS
# -----------------------------
st.subheader("Filtrer les alertes")

col1, col2, col3 = st.columns(3)

with col1:
    status_filter = st.selectbox(
        "Niveau de risque",
        ["Tous", "Critique", "Élevé", "Moyen"]
    )

with col2:
    type_filter = st.selectbox(
        "Type de transaction",
        ["Tous"] + sorted(df["Type"].unique().tolist())
    )

with col3:
    search_id = st.text_input(
        "Rechercher par identifiant",
        placeholder="Exemple : TXN001"
    )

filtered_df = df.copy()

if status_filter != "Tous":
    filtered_df = filtered_df[
        filtered_df["Statut"] == status_filter
    ]

if type_filter != "Tous":
    filtered_df = filtered_df[
        filtered_df["Type"] == type_filter
    ]

if search_id:
    filtered_df = filtered_df[
        filtered_df["ID"].str.contains(search_id, case=False)
    ]

# -----------------------------
# ALERT TABLE
# -----------------------------
st.subheader("Liste des transactions suspectes")

st.caption(
    f"{len(filtered_df)} alerte(s) affichée(s) sur {len(df)}"
)

if not filtered_df.empty:
    st.dataframe(
        filtered_df,
        use_container_width=True,
        hide_index=True,
        column_config={
            "Risque": st.column_config.ProgressColumn(
                "Score de risque",
                min_value=0,
                max_value=100,
                format="%d/100"
            ),
            "Montant": st.column_config.NumberColumn(
                "Montant",
                format="%,.2f"
            )
        }
    )
else:
    st.info("Aucune alerte ne correspond aux filtres sélectionnés.")

# -----------------------------
# ALERT DETAILS
# -----------------------------
st.divider()
st.subheader("Détails d'une alerte")

if not filtered_df.empty:
    selected_id = st.selectbox(
        "Sélectionner une transaction",
        filtered_df["ID"].tolist()
    )

    selected_alert = filtered_df[
        filtered_df["ID"] == selected_id
    ].iloc[0]

    c1, c2 = st.columns(2)

    with c1:
        st.markdown("**Informations de la transaction**")
        st.write(f"Identifiant : {selected_alert['ID']}")
        st.write(f"Type : {selected_alert['Type']}")
        st.write(f"Montant : {selected_alert['Montant']:,.2f}")
        st.write(f"Heure : {selected_alert['Heure']}")

    with c2:
        st.markdown("**Évaluation du risque**")
        st.write(f"Niveau : {selected_alert['Statut']}")
        st.write(f"Score : {selected_alert['Risque']}/100")

        if selected_alert["Risque"] >= 90:
            st.error("Risque critique : vérification prioritaire recommandée.")
        elif selected_alert["Risque"] >= 70:
            st.warning("Risque élevé : une vérification est recommandée.")
        else:
            st.info("Risque modéré : surveillance recommandée.")

# -----------------------------
# FOOTNOTE
# -----------------------------
st.divider()
st.caption(
    "FinGuard © 2026 — Données simulées pour les tests de l'interface."
)
