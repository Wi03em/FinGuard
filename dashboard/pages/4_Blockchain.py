
import streamlit as st
import pandas as pd
import hashlib
from datetime import datetime

# -----------------------------
# CONFIGURATION
# -----------------------------
st.set_page_config(
    page_title="Blockchain | FinGuard",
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
.block-card {
    background-color: white;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
    padding: 18px;
    margin-bottom: 12px;
}
</style>
""", unsafe_allow_html=True)

# -----------------------------
# HEADER
# -----------------------------
st.title("Blockchain et traçabilité")
st.markdown(
    "Suivi des enregistrements et vérification de l'intégrité "
    "des transactions financières."
)

st.divider()

# -----------------------------
# SIMULATED BLOCKCHAIN
# -----------------------------
def calculate_hash(index, timestamp, transaction_id, amount, previous_hash):
    content = (
        f"{index}{timestamp}{transaction_id}"
        f"{amount}{previous_hash}"
    )
    return hashlib.sha256(content.encode()).hexdigest()


if "blockchain_data" not in st.session_state:
    initial_blocks = [
        {
            "index": 1,
            "timestamp": "2026-12-06 09:00:00",
            "transaction_id": "TXN001",
            "amount": 12500,
            "previous_hash": "0" * 64
        },
        {
            "index": 2,
            "timestamp": "2026-12-06 09:15:00",
            "transaction_id": "TXN002",
            "amount": 8500,
            "previous_hash": ""
        },
        {
            "index": 3,
            "timestamp": "2026-12-06 09:30:00",
            "transaction_id": "TXN003",
            "amount": 3200,
            "previous_hash": ""
        }
    ]

    for block in initial_blocks:
        block["hash"] = calculate_hash(
            block["index"],
            block["timestamp"],
            block["transaction_id"],
            block["amount"],
            block["previous_hash"]
        )

        if block["index"] > 1:
            block["previous_hash"] = initial_blocks[
                block["index"] - 2
            ]["hash"]

            block["hash"] = calculate_hash(
                block["index"],
                block["timestamp"],
                block["transaction_id"],
                block["amount"],
                block["previous_hash"]
            )

    st.session_state.blockchain_data = initial_blocks


blocks = st.session_state.blockchain_data

# -----------------------------
# KPI
# -----------------------------
col1, col2, col3, col4 = st.columns(4)

col1.metric("Blocs enregistrés", len(blocks))
col2.metric("Transactions tracées", len(blocks))
col3.metric("État de la chaîne", "Valide")
col4.metric("Algorithme", "SHA-256")

st.divider()

# -----------------------------
# BLOCKCHAIN STATUS
# -----------------------------
st.subheader("État de la blockchain")

st.success(
    "La chaîne simulée est disponible. "
    "Vérifiez son intégrité avant de consulter les blocs."
)

# -----------------------------
# BLOCKCHAIN VISUALIZATION
# -----------------------------
st.subheader("Historique des blocs")

for block in blocks:
    with st.expander(
        f"Bloc #{block['index']} — {block['transaction_id']}"
    ):
        st.write(f"**Date :** {block['timestamp']}")
        st.write(f"**Transaction :** {block['transaction_id']}")
        st.write(f"**Montant :** {block['amount']:,.2f}")
        st.code(block["previous_hash"], language=None)
        st.caption("Hash précédent")
        st.code(block["hash"], language=None)
        st.caption("Hash du bloc")

# -----------------------------
# INTEGRITY VERIFICATION
# -----------------------------
def verify_blockchain(chain):
    for i, block in enumerate(chain):
        expected_previous = (
            "0" * 64 if i == 0 else chain[i - 1]["hash"]
        )

        if block["previous_hash"] != expected_previous:
            return False

        expected_hash = calculate_hash(
            block["index"],
            block["timestamp"],
            block["transaction_id"],
            block["amount"],
            block["previous_hash"]
        )

        if block["hash"] != expected_hash:
            return False

    return True


st.divider()
st.subheader("Vérification de l'intégrité")

if st.button("Vérifier la blockchain", width="stretch"):
    if verify_blockchain(blocks):
        st.success("Intégrité vérifiée : aucun changement détecté.")
    else:
        st.error("Anomalie détectée dans la chaîne de blocs.")

# -----------------------------
# ADD BLOCK
# -----------------------------
st.divider()
st.subheader("Ajouter un enregistrement simulé")

with st.form("new_block_form"):
    transaction_id = st.text_input(
        "Identifiant de transaction",
        placeholder="Exemple : TXN004"
    )

    amount = st.number_input(
        "Montant",
        min_value=0.0,
        step=100.0
    )

    submitted = st.form_submit_button(
        "Ajouter le bloc",
        width="stretch"
    )

    if submitted:
        if not transaction_id.strip():
            st.error("Veuillez saisir un identifiant.")
        elif any(
            b["transaction_id"] == transaction_id.strip()
            for b in blocks
        ):
            st.error("Cette transaction existe déjà.")
        else:
            previous_hash = blocks[-1]["hash"]

            new_block = {
                "index": len(blocks) + 1,
                "timestamp": datetime.now().strftime(
                    "%Y-%m-%d %H:%M:%S"
                ),
                "transaction_id": transaction_id.strip(),
                "amount": amount,
                "previous_hash": previous_hash
            }

            new_block["hash"] = calculate_hash(
                new_block["index"],
                new_block["timestamp"],
                new_block["transaction_id"],
                new_block["amount"],
                new_block["previous_hash"]
            )

            st.session_state.blockchain_data.append(new_block)

            st.success("Bloc ajouté à la chaîne simulée.")
            st.rerun()

# -----------------------------
# FOOTER
# -----------------------------
st.divider()

st.caption(
    "FinGuard © 2026 — Blockchain simulée avec SHA-256. "
    "Aucun réseau blockchain réel n'est connecté."
)
