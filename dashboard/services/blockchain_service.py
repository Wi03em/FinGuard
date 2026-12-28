import hashlib
import json
from pathlib import Path

from dotenv import load_dotenv
from web3 import Web3

from dashboard.services.data_service import _get_connection


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEPLOYMENT_PATH = PROJECT_ROOT / "blockchain" / "deployment.json"
load_dotenv(PROJECT_ROOT / ".env")

ARTIFACT_PATH = (
    PROJECT_ROOT
    / "blockchain"
    / "artifacts"
    / "contracts"
    / "FraudProofRegistry.sol"
    / "FraudProofRegistry.json"
)


def _load_contract():
    if not DEPLOYMENT_PATH.is_file() or not ARTIFACT_PATH.is_file():
        raise RuntimeError("Configuration ou artefact du contrat introuvable.")

    deployment = json.loads(DEPLOYMENT_PATH.read_text(encoding="utf-8"))
    artifact = json.loads(ARTIFACT_PATH.read_text(encoding="utf-8"))

    rpc_url = deployment["rpcUrl"]
    if not rpc_url.startswith(("http://127.0.0.1:", "http://localhost:")):
        raise RuntimeError("Seul un RPC local est autorisé pour cette configuration.")

    w3 = Web3(Web3.HTTPProvider(rpc_url, request_kwargs={"timeout": 5}))

    if not w3.is_connected():
        raise ConnectionError("Impossible de joindre le réseau Hardhat.")

    expected_chain_id = int(deployment["chainId"])
    if w3.eth.chain_id != expected_chain_id:
        raise RuntimeError("Le Chain ID du réseau ne correspond pas au déploiement.")

    address = Web3.to_checksum_address(deployment["address"])

    if not w3.eth.get_code(address):
        raise RuntimeError("Aucun contrat déployé à cette adresse.")

    contract = w3.eth.contract(address=address, abi=artifact["abi"])

    return w3, contract, deployment


def _ensure_proofs_table():
    connection = _get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS blockchain_proofs (
                alert_id TEXT PRIMARY KEY,
                proof_hash VARCHAR(66) UNIQUE NOT NULL,
                tx_hash VARCHAR(66) UNIQUE NOT NULL,
                block_number BIGINT NOT NULL,
                contract_address VARCHAR(42) NOT NULL,
                network TEXT NOT NULL,
                chain_id BIGINT NOT NULL,
                registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
        """)
        connection.commit()
        cursor.close()
    finally:
        connection.close()


def _get_alert(alert_id):
    connection = _get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            SELECT
                CONCAT(kafka_topic, '-', kafka_partition, '-', kafka_offset),
                kafka_topic,
                kafka_partition,
                kafka_offset,
                step,
                type,
                amount,
                transaction_timestamp,
                transaction_category,
                fraud_score,
                model_threshold,
                is_predicted_fraud
            FROM transactions
            WHERE CONCAT(
                kafka_topic, '-', kafka_partition, '-', kafka_offset
            ) = %s
            AND is_predicted_fraud IS TRUE
            LIMIT 1;
        """, (alert_id,))

        row = cursor.fetchone()
        cursor.close()

        if row is None:
            return None

        keys = [
            "id", "kafka_topic", "kafka_partition", "kafka_offset",
            "step", "type", "amount", "transaction_timestamp",
            "transaction_category", "fraud_score", "model_threshold",
            "is_predicted_fraud",
        ]
        return dict(zip(keys, row))
    finally:
        connection.close()


def _calculate_proof_hash(alert):
    timestamp = alert["transaction_timestamp"]

    payload = {
        "id": alert["id"],
        "kafka_topic": alert["kafka_topic"],
        "kafka_partition": alert["kafka_partition"],
        "kafka_offset": alert["kafka_offset"],
        "step": alert["step"],
        "type": alert["type"],
        "amount": alert["amount"],
        "transaction_timestamp": timestamp.isoformat() if timestamp else None,
        "transaction_category": alert["transaction_category"],
        "fraud_score": alert["fraud_score"],
        "model_threshold": alert["model_threshold"],
        "is_predicted_fraud": alert["is_predicted_fraud"],
    }

    canonical_json = json.dumps(
        payload,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
        allow_nan=False,
    )

    return "0x" + hashlib.sha256(
        canonical_json.encode("utf-8")
    ).hexdigest()


def get_blockchain_status():
    w3, contract, deployment = _load_contract()

    return {
        "connected": True,
        "network": deployment["network"],
        "chain_id": w3.eth.chain_id,
        "contract_address": contract.address,
        "owner": contract.functions.owner().call(),
        "latest_block": w3.eth.block_number,
    }


def list_proofs():
    _ensure_proofs_table()

    connection = _get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            SELECT
                p.alert_id,
                p.proof_hash,
                p.tx_hash,
                p.block_number,
                p.contract_address,
                p.network,
                p.chain_id,
                p.registered_at,
                t.amount,
                t.fraud_score,
                t.transaction_category,
                t.transaction_timestamp
            FROM blockchain_proofs p
            LEFT JOIN transactions t
              ON CONCAT(
                  t.kafka_topic, '-', t.kafka_partition, '-', t.kafka_offset
              ) = p.alert_id
            ORDER BY p.registered_at DESC;
        """)

        rows = cursor.fetchall()
        cursor.close()

        keys = [
            "alert_id", "proof_hash", "tx_hash", "block_number",
            "contract_address", "network", "chain_id", "registered_at",
            "amount", "fraud_score", "transaction_category",
            "transaction_timestamp",
        ]

        results = []
        for row in rows:
            item = dict(zip(keys, row))
            item["proof_hash"] = item["proof_hash"].strip()
            item["tx_hash"] = item["tx_hash"].strip()
            if item["registered_at"]:
                item["registered_at"] = item["registered_at"].isoformat()
            if item["transaction_timestamp"]:
                item["transaction_timestamp"] = (
                    item["transaction_timestamp"].isoformat()
                )
            if item["fraud_score"] is not None:
                item["risk_score"] = round(float(item["fraud_score"]) * 100, 2)
            results.append(item)

        return results
    finally:
        connection.close()


def register_alert_proof(alert_id):
    _ensure_proofs_table()

    connection = _get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            SELECT alert_id, proof_hash, tx_hash, block_number,
                   contract_address, network, chain_id, registered_at
            FROM blockchain_proofs
            WHERE alert_id = %s;
        """, (alert_id,))
        existing = cursor.fetchone()
        cursor.close()

        if existing:
            return {
                "already_registered": True,
                "alert_id": existing[0],
                "proof_hash": existing[1].strip(),
                "tx_hash": existing[2].strip(),
                "block_number": existing[3],
                "contract_address": existing[4],
                "network": existing[5],
                "chain_id": existing[6],
                "registered_at": existing[7].isoformat(),
            }
    finally:
        connection.close()

    alert = _get_alert(alert_id)
    if alert is None:
        raise ValueError("Aucune alerte IA correspondante dans PostgreSQL.")

    proof_hash = _calculate_proof_hash(alert)
    proof_bytes = bytes.fromhex(proof_hash[2:])

    w3, contract, deployment = _load_contract()

    owner = contract.functions.owner().call()
    available_accounts = [account.lower() for account in w3.eth.accounts]

    if owner.lower() not in available_accounts:
        raise RuntimeError(
            "Le compte propriétaire du contrat n'est pas déverrouillé localement."
        )

    transaction_hash = contract.functions.registerProof(
        alert_id,
        proof_bytes,
    ).transact({"from": owner})

    receipt = w3.eth.wait_for_transaction_receipt(transaction_hash)

    if receipt.status != 1:
        raise RuntimeError("La transaction blockchain a échoué.")

    is_registered = contract.functions.verifyProof(proof_bytes).call()
    if not is_registered:
        raise RuntimeError("La preuve n'a pas été retrouvée sur le contrat.")

    result = {
        "already_registered": False,
        "alert_id": alert_id,
        "proof_hash": proof_hash,
        "tx_hash": receipt.transactionHash.hex(),
        "block_number": receipt.blockNumber,
        "contract_address": contract.address,
        "network": deployment["network"],
        "chain_id": w3.eth.chain_id,
    }

    connection = _get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO blockchain_proofs (
                alert_id, proof_hash, tx_hash, block_number,
                contract_address, network, chain_id
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s);
        """, (
            result["alert_id"],
            result["proof_hash"],
            result["tx_hash"],
            result["block_number"],
            result["contract_address"],
            result["network"],
            result["chain_id"],
        ))
        connection.commit()
        cursor.close()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()

    return result


def verify_alert_proof(alert_id):
    _ensure_proofs_table()

    alert = _get_alert(alert_id)
    if alert is None:
        raise ValueError("Aucune alerte IA correspondante dans PostgreSQL.")

    recalculated_hash = _calculate_proof_hash(alert)

    connection = _get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            SELECT proof_hash, tx_hash, block_number
            FROM blockchain_proofs
            WHERE alert_id = %s;
        """, (alert_id,))
        stored = cursor.fetchone()
        cursor.close()
    finally:
        connection.close()

    if stored is None:
        return {
            "alert_id": alert_id,
            "registered": False,
            "integrity_valid": False,
            "message": "Aucune preuve enregistrée pour cette alerte.",
        }

    stored_hash = stored[0].strip()
    w3, contract, deployment = _load_contract()
    proof_bytes = bytes.fromhex(stored_hash[2:])

    on_chain = contract.functions.verifyProof(proof_bytes).call()
    chain_proof = contract.functions.getProof(proof_bytes).call()

    hash_matches = recalculated_hash.lower() == stored_hash.lower()
    alert_id_matches = chain_proof[0] == alert_id

    return {
        "alert_id": alert_id,
        "registered": bool(on_chain),
        "database_hash_matches": hash_matches,
        "on_chain_alert_id_matches": alert_id_matches,
        "integrity_valid": bool(
            on_chain and hash_matches and alert_id_matches
        ),
        "stored_hash": stored_hash,
        "recalculated_hash": recalculated_hash,
        "tx_hash": stored[1].strip(),
        "block_number": stored[2],
        "network": deployment["network"],
        "chain_id": w3.eth.chain_id,
    }