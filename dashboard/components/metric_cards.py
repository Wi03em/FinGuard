import streamlit as st


def render_metric_card(title, value, delta=None):
    """Affiche une carte KPI individuelle."""

    delta_html = ""
    if delta:
        delta_html = (
            f'<p style="color:#1685D9; font-size:12px; margin:8px 0 0 0;">'
            f'{delta}</p>'
        )

    html = (
        '<div style="background:white; border:1px solid #E5EAF0; '
        'border-radius:12px; padding:20px; min-height:135px; '
        'box-shadow:0 2px 8px rgba(0,0,0,0.04);">'
        f'<span style="color:#64748B; font-size:13px;">{title}</span>'
        f'<h2 style="color:#102F4F; font-size:27px; margin:12px 0 0 0;">'
        f'{value}</h2>'
        f'{delta_html}</div>'
    )
    st.markdown(html, unsafe_allow_html=True)


def render_metric_cards(metrics):
    """Affiche plusieurs cartes KPI sur une même ligne."""
    columns = st.columns(len(metrics))

    for column, metric in zip(columns, metrics):
        with column:
            render_metric_card(
                title=metric["title"],
                value=metric["value"],
                delta=metric.get("delta"),
            )