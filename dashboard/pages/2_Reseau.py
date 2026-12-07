
import streamlit as st
import plotly.graph_objects as go
import pandas as pd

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
</style>
""", unsafe_allow_html=True)

# -----------------------------
# HEADER
# -----------------------------
st.title("Analyse du réseau financier")
st.markdown(
    "Visualisation des relations entre les comptes et détection "
    "des comportements financiers suspects."
)

st.divider()

# -----------------------------
# SIMULATED DATA
# -----------------------------
nodes = pd.DataFrame([
    {"id": "A001", "risk": 95, "type": "Compte suspect", "x": 0, "y": 2},
    {"id": "A002", "risk": 85, "type": "Compte suspect", "x": 2, "y": 3},
    {"id": "A003", "risk": 25, "type": "Compte normal", "x": -2, "y": 3},
    {"id": "A004", "risk": 70, "type": "Compte suspect", "x": 3, "y": 1},
    {"id": "A005", "risk": 15, "type": "Compte normal", "x": -3, "y": 1},
    {"id": "A006", "risk": 90, "type": "Compte suspect", "x": 0, "y": 0},
    {"id": "A007", "risk": 35, "type": "Compte normal", "x": -2, "y": -1},
    {"id": "A008", "risk": 80, "type": "Compte suspect", "x": 2, "y": -2},
    {"id": "A009", "risk": 20, "type": "Compte normal", "x": 4, "y": -1},
])

edges = [
    ("A001", "A002", 12000),
    ("A001", "A003", 2500),
    ("A002", "A004", 8500),
    ("A002", "A006", 15000),
    ("A003", "A005", 1200),
    ("A004", "A006", 7000),
    ("A005", "A007", 900),
    ("A006", "A008", 11000),
    ("A008", "A009", 1800),
]

# -----------------------------
# KPI
# -----------------------------
col1, col2, col3, col4 = st.columns(4)

col1.metric("Comptes analysés", len(nodes))
col2.metric("Relations détectées", len(edges))
col3.metric(
    "Comptes suspects",
    len(nodes[nodes["risk"] >= 70])
)
col4.metric(
    "Transactions liées",
    f"{sum(edge[2] for edge in edges):,}"
)

st.divider()

# -----------------------------
# FILTERS
# -----------------------------
st.subheader("Filtres du réseau")

col1, col2 = st.columns(2)

with col1:
    risk_filter = st.selectbox(
        "Afficher les comptes",
        ["Tous", "Comptes suspects", "Comptes normaux"]
    )

with col2:
    min_risk = st.slider(
        "Score de risque minimum",
        min_value=0,
        max_value=100,
        value=0
    )

if risk_filter == "Comptes suspects":
    filtered_nodes = nodes[nodes["risk"] >= 70]
elif risk_filter == "Comptes normaux":
    filtered_nodes = nodes[nodes["risk"] < 70]
else:
    filtered_nodes = nodes.copy()

filtered_nodes = filtered_nodes[
    filtered_nodes["risk"] >= min_risk
]

# -----------------------------
# NETWORK GRAPH
# -----------------------------
st.subheader("Graphe des relations financières")

visible_ids = set(filtered_nodes["id"])

filtered_edges = [
    edge for edge in edges
    if edge[0] in visible_ids and edge[1] in visible_ids
]

fig = go.Figure()

# Connections
for source, target, amount in filtered_edges:
    source_node = nodes[nodes["id"] == source].iloc[0]
    target_node = nodes[nodes["id"] == target].iloc[0]

    fig.add_trace(go.Scatter(
        x=[source_node["x"], target_node["x"]],
        y=[source_node["y"], target_node["y"]],
        mode="lines",
        line=dict(color="#94A3B8", width=1.5),
        hovertemplate=(
            f"{source} → {target}<br>"
            f"Montant : {amount:,.0f}<extra></extra>"
        ),
        showlegend=False
    ))

# Account nodes
colors = [
    "#E45757" if risk >= 70 else "#1685D9"
    for risk in filtered_nodes["risk"]
]

fig.add_trace(go.Scatter(
    x=filtered_nodes["x"],
    y=filtered_nodes["y"],
    mode="markers+text",
    text=filtered_nodes["id"],
    textposition="top center",
    marker=dict(
        size=28,
        color=colors,
        line=dict(color="white", width=2)
    ),
    customdata=filtered_nodes[["risk", "type"]].values,
    hovertemplate=(
        "Compte : %{text}<br>"
        "Risque : %{customdata[0]}/100<br>"
        "Type : %{customdata[1]}<extra></extra>"
    ),
    showlegend=False
))

fig.update_layout(
    height=550,
    paper_bgcolor="white",
    plot_bgcolor="white",
    margin=dict(l=20, r=20, t=30, b=20),
    xaxis=dict(visible=False),
    yaxis=dict(visible=False),
    hovermode="closest"
)

st.plotly_chart(fig, width="stretch")

st.caption(
    "Rouge : compte suspect | Bleu : compte normal. "
    "Survole les comptes et les relations pour afficher les détails."
)

# -----------------------------
# ACCOUNT DETAILS
# -----------------------------
st.divider()
st.subheader("Détails d'un compte")

if not filtered_nodes.empty:
    selected_account = st.selectbox(
        "Sélectionner un compte",
        filtered_nodes["id"].tolist()
    )

    account = nodes[nodes["id"] == selected_account].iloc[0]

    col1, col2, col3 = st.columns(3)

    col1.metric("Identifiant", account["id"])
    col2.metric("Score de risque", f'{account["risk"]}/100')
    col3.metric("Catégorie", account["type"])

    related = [
        {
            "Compte associé": target if source == selected_account else source,
            "Montant": amount
        }
        for source, target, amount in edges
        if source == selected_account or target == selected_account
    ]

    st.markdown("**Transactions liées à ce compte**")

    if related:
        st.dataframe(
            pd.DataFrame(related),
            hide_index=True,
            width="stretch"
        )
    else:
        st.info("Aucune relation détectée pour ce compte.")
else:
    st.info("Aucun compte ne correspond aux filtres.")

# -----------------------------
# FOOTER
# -----------------------------
st.divider()
st.caption(
    "FinGuard © 2026 — Réseau et transactions simulés pour les tests."
)
