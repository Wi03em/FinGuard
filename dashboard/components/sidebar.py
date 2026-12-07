import streamlit as st

SIDEBAR_CSS = """
<style>
[data-testid="stSidebarContent"] {
    display: flex;
    flex-direction: column;
}
[data-testid="stSidebarHeader"]      { order: 0; }
[data-testid="stSidebarUserContent"] { order: 1; }  /* logo */
[data-testid="stSidebarNav"]         { order: 2; }  /* les 6 pages */
</style>
"""


def render_sidebar():
    """Affiche le logo FinGuard au-dessus du menu natif des pages."""
    st.markdown(SIDEBAR_CSS, unsafe_allow_html=True)

    with st.sidebar:
        st.markdown(
            '<div style="padding:10px 5px 20px 5px; '
            'border-bottom:1px solid rgba(255,255,255,0.15);">'
            '<h1 style="color:white; font-size:30px; margin:0;">🛡️ FinGuard</h1>'
            '<p style="color:#AABBD0; font-size:13px; margin:4px 0 0 0;">'
            'AI Financial Fraud Detection</p>'
            '</div>',
            unsafe_allow_html=True
        )