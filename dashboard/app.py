
import streamlit as st

from components.sidebar import render_sidebar
from components.metric_cards import render_metric_cards
from components.charts import (
    render_transactions_chart,
    render_risk_distribution
)

from services.data_service import (
    get_dashboard_metrics,
    get_transactions_chart_data,
    get_risk_distribution_data,
    get_recent_alerts,
    get_component_status
)


# --------------------------------------------------
# 1. CONFIGURATION
# --------------------------------------------------

st.set_page_config(
    page_title="FinGuard | Financial Fraud Detection",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)


# --------------------------------------------------
# 2. STYLE CSS
# --------------------------------------------------

st.markdown(
    """
    <style>
        .stApp {
            background-color: #F3F6FA;
        }

        [data-testid="stSidebar"] {
            background-color: #102F4F;
        }

        [data-testid="stSidebar"] * {
            color: white;
        }

        .main-title {
            color: #102F4F;
            font-size: 30px;
            font-weight: 700;
            margin-bottom: 0;
        }

        .subtitle {
            color: #64748B;
            font-size: 14px;
            margin-top: 5px;
        }

        .section-title {
            color: #102F4F;
            font-size: 19px;
            font-weight: 600;
        }

        .status-card {
            background-color: white;
            border: 1px solid #E5EAF0;
            border-radius: 10px;
            padding: 14px;
            margin-bottom: 8px;
        }

        .status-name {
            color: #102F4F;
            font-weight: 600;
        }

        .status-value {
            color: #D99A28;
            font-size: 13px;
        }

        footer {
            visibility: hidden;
        }
        h1, h2, h3, h4 { color: #102F4F; }
        [data-testid="stMetricLabel"] p { color: #64748B; }
        [data-testid="stMetricValue"]  { color: #102F4F; }
    </style>
    """,
    unsafe_allow_html=True
)


# --------------------------------------------------
# 3. SIDEBAR NAVIGATION
# --------------------------------------------------

render_sidebar()


# --------------------------------------------------
# 4. HEADER
# --------------------------------------------------

st.markdown(
    '<p class="main-title">Surveillance en temps réel</p>',
    unsafe_allow_html=True
)

st.markdown(
    """
    <p class="subtitle">
        Vue globale de la surveillance et de la détection
        des transactions financières suspectes.
    </p>
    """,
    unsafe_allow_html=True
)

st.markdown("---")


# --------------------------------------------------
# 5. KEY PERFORMANCE INDICATORS
# --------------------------------------------------

st.markdown(
    '<p class="section-title">Indicateurs clés de performance</p>',
    unsafe_allow_html=True
)

metrics = get_dashboard_metrics()

render_metric_cards(metrics)

st.markdown("<br>", unsafe_allow_html=True)


# --------------------------------------------------
# 6. MAIN CHARTS
# --------------------------------------------------

st.markdown(
    '<p class="section-title">Analyse des transactions</p>',
    unsafe_allow_html=True
)

col1, col2 = st.columns(2)

with col1:
    transactions_data = get_transactions_chart_data()
    render_transactions_chart(transactions_data)

with col2:
    risk_data = get_risk_distribution_data()
    render_risk_distribution(risk_data)


# --------------------------------------------------
# 7. SYSTEM COMPONENTS STATUS
# --------------------------------------------------

st.markdown("---")

st.markdown(
    '<p class="section-title">État des composants du système</p>',
    unsafe_allow_html=True
)

component_status = get_component_status()

status_columns = st.columns(5)

for column, (name, status) in zip(
    status_columns,
    component_status.items()
):
    with column:
        st.markdown(
            f"""
            <div class="status-card">
                <p class="status-name">{name}</p>
                <p class="status-value">● {status}</p>
            </div>
            """,
            unsafe_allow_html=True
        )


# --------------------------------------------------
# 8. ALERTS SUMMARY
# --------------------------------------------------

st.markdown("---")

st.markdown(
    '<p class="section-title">Résumé des alertes</p>',
    unsafe_allow_html=True
)

alerts = get_recent_alerts()

total_alerts = len(alerts)
pending_alerts = (
    len(alerts[alerts["Statut"] == "À examiner"])
    if not alerts.empty
    else 0
)

alert_col1, alert_col2, alert_col3 = st.columns(3)

alert_col1.metric(
    "Alertes récentes affichées",
    total_alerts
)

alert_col2.metric(
    "À examiner",
    pending_alerts
)

alert_col3.metric(
    "Score moyen des alertes",
    (
        f'{alerts["Score de risque (%)"].mean():.2f}%'
        if not alerts.empty
        else "—"
    )
)

# --------------------------------------------------
# 9. FOOTER
# --------------------------------------------------

st.markdown("---")

st.markdown(
    """
    <div style="
        text-align:center;
        color:#94A3B8;
        font-size:12px;
        padding:15px;
    ">
        FinGuard © 2026 |
        AI-Powered Financial Fraud Detection Platform
        <br>
        Demonstration interface - Simulated data
    </div>
    """,
    unsafe_allow_html=True
)
