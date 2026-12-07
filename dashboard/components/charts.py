
import streamlit as st
import plotly.express as px


# Couleurs du thème FinGuard
NAVY = "#102F4F"
BLUE = "#1685D9"
LIGHT_BLUE = "#80BCEB"
RED = "#E45757"


def render_transactions_chart(df):
    """
    Affiche l'évolution du nombre de transactions
    et des fraudes détectées.
    
    Colonnes attendues :
    time, transactions, frauds
    """

    st.markdown("### Évolution des transactions")

    fig = px.line(
        df,
        x="time",
        y=["transactions", "frauds"],
        labels={
            "time": "Période",
            "value": "Nombre de transactions",
            "variable": "Indicateur"
        },
        color_discrete_map={
            "transactions": BLUE,
            "frauds": RED
        }
    )

    fig.update_layout(
        height=350,
        plot_bgcolor="white",
        paper_bgcolor="white",
        font=dict(color=NAVY),
        legend_title_text="",
        margin=dict(l=10, r=10, t=20, b=10),
        hovermode="x unified"
    )

    fig.update_xaxes(showgrid=False)
    fig.update_yaxes(
        showgrid=True,
        gridcolor="#E9EEF5"
    )

    st.plotly_chart(fig, use_container_width=True)


def render_risk_distribution(df):
    """
    Affiche la distribution des scores de risque.

    Colonnes attendues :
    risk_score
    """

    st.markdown("### Distribution des scores de risque")

    fig = px.histogram(
        df,
        x="risk_score",
        nbins=20,
        labels={
            "risk_score": "Score de risque",
            "count": "Nombre de transactions"
        },
        color_discrete_sequence=[BLUE]
    )

    fig.update_layout(
        height=350,
        plot_bgcolor="white",
        paper_bgcolor="white",
        font=dict(color=NAVY),
        margin=dict(l=10, r=10, t=20, b=10),
        showlegend=False
    )

    fig.update_xaxes(showgrid=False)
    fig.update_yaxes(
        showgrid=True,
        gridcolor="#E9EEF5"
    )

    st.plotly_chart(fig, use_container_width=True)
