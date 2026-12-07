
import streamlit as st
import pandas as pd
import plotly.express as px
from datetime import date
from io import BytesIO

# -----------------------------
# CONFIGURATION
# -----------------------------
st.set_page_config(
    page_title="Rapports | FinGuard",
    layout="wide"
)

st.markdown("""
<style>
.stApp {
    background-color: #F3F6FA;
}
h1, h2, h3 {
    color: #102F4F;
}
</style>
""", unsafe_allow_html=True)

# -----------------------------
# HEADER
# -----------------------------
st.title("Rapports et analyses")
st.markdown(
    "Consultez les statistiques financières et exportez "
    "des rapports de surveillance."
)

st.divider()

# -----------------------------
# SIMULATED DATA
# -----------------------------
df = pd.DataFrame([
    {"ID": "TXN001", "Type": "TRANSFER", "Montant": 12500, "Risque": 98, "Statut": "Suspecte"},
    {"ID": "TXN002", "Type": "CASH_OUT", "Montant": 8500, "Risque": 91, "Statut": "Suspecte"},
    {"ID": "TXN003", "Type": "PAYMENT", "Montant": 3200, "Risque": 78, "Statut": "Suspecte"},
    {"ID": "TXN004", "Type": "TRANSFER", "Montant": 7200, "Risque": 65, "Statut": "Normale"},
    {"ID": "TXN005", "Type": "CASH_OUT", "Montant": 950, "Risque": 42, "Statut": "Normale"},
    {"ID": "TXN006", "Type": "TRANSFER", "Montant": 15000, "Risque": 99, "Statut": "Suspecte"},
    {"ID": "TXN007", "Type": "PAYMENT", "Montant": 1800, "Risque": 20, "Statut": "Normale"},
    {"ID": "TXN008", "Type": "CASH_OUT", "Montant": 6400, "Risque": 85, "Statut": "Suspecte"},
    {"ID": "TXN009", "Type": "TRANSFER", "Montant": 4300, "Risque": 35, "Statut": "Normale"},
    {"ID": "TXN010", "Type": "PAYMENT", "Montant": 2100, "Risque": 75, "Statut": "Suspecte"},
])

# -----------------------------
# REPORT FILTERS
# -----------------------------
st.subheader("Paramètres du rapport")

col1, col2 = st.columns(2)

with col1:
    report_type = st.selectbox(
        "Type de rapport",
        ["Rapport global", "Transactions suspectes", "Transactions normales"]
    )

with col2:
    risk_threshold = st.slider(
        "Seuil de risque",
        0, 100, 70
    )

if report_type == "Transactions suspectes":
    report_df = df[
        (df["Statut"] == "Suspecte") &
        (df["Risque"] >= risk_threshold)
    ]
elif report_type == "Transactions normales":
    report_df = df[df["Statut"] == "Normale"]
else:
    report_df = df.copy()

st.divider()

# -----------------------------
# KPI
# -----------------------------
st.subheader("Indicateurs du rapport")

total = len(report_df)
suspicious = len(report_df[report_df["Statut"] == "Suspecte"])
normal = len(report_df[report_df["Statut"] == "Normale"])
total_amount = report_df["Montant"].sum()

c1, c2, c3, c4 = st.columns(4)

c1.metric("Transactions analysées", total)
c2.metric("Transactions suspectes", suspicious)
c3.metric("Transactions normales", normal)
c4.metric("Montant total", f"{total_amount:,.0f}")

st.divider()

# -----------------------------
# CHARTS
# -----------------------------
st.subheader("Analyse statistique")

col1, col2 = st.columns(2)

with col1:
    status_counts = report_df["Statut"].value_counts().reset_index()
    status_counts.columns = ["Statut", "Nombre"]

    fig1 = px.pie(
        status_counts,
        names="Statut",
        values="Nombre",
        hole=0.55,
        color="Statut",
        color_discrete_map={
            "Suspecte": "#E45757",
            "Normale": "#1685D9"
        },
        title="Répartition des transactions"
    )
    fig1.update_layout(
        paper_bgcolor="white",
        plot_bgcolor="white",
        font=dict(color="#102F4F"),
        height=350
    )
    st.plotly_chart(fig1, width="stretch")

with col2:
    type_counts = report_df["Type"].value_counts().reset_index()
    type_counts.columns = ["Type", "Nombre"]

    fig2 = px.bar(
        type_counts,
        x="Type",
        y="Nombre",
        color="Type",
        title="Transactions par catégorie",
        color_discrete_sequence=["#1685D9", "#3B82F6", "#102F4F"]
    )
    fig2.update_layout(
        paper_bgcolor="white",
        plot_bgcolor="white",
        font=dict(color="#102F4F"),
        height=350,
        showlegend=False
    )
    st.plotly_chart(fig2, width="stretch")

st.divider()

# -----------------------------
# DATA TABLE
# -----------------------------
st.subheader("Données du rapport")

st.dataframe(
    report_df,
    width="stretch",
    hide_index=True
)

# -----------------------------
# EXPORT EXCEL
# -----------------------------
st.divider()
st.subheader("Exporter le rapport")

def generate_excel(data):
    output = BytesIO()

    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        data.to_excel(
            writer,
            index=False,
            sheet_name="Rapport FinGuard"
        )

    return output.getvalue()

col1, col2 = st.columns(2)

with col1:
    st.download_button(
        label="Télécharger en CSV",
        data=report_df.to_csv(index=False).encode("utf-8-sig"),
        file_name="FinGuard_Rapport.csv",
        mime="text/csv",
        width="stretch"
    )

with col2:
    st.download_button(
        label="Télécharger en Excel",
        data=generate_excel(report_df),
        file_name="FinGuard_Rapport.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        width="stretch"
    )

st.divider()

# -----------------------------
# FOOTER
# -----------------------------
st.caption(
    f"FinGuard © 2026 — Rapport généré le {date.today().strftime('%d/%m/%Y')}. "
    "Données simulées pour les tests."
)
