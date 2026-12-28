import os
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import (
    InvalidHashError,
    VerificationError,
    VerifyMismatchError,
)
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from dashboard.services import data_service

load_dotenv()

ADMIN_EMAIL = os.getenv("FINGUARD_ADMIN_EMAIL", "").strip()
ADMIN_PASSWORD_HASH = os.getenv("FINGUARD_ADMIN_PASSWORD_HASH", "")
JWT_SECRET = os.getenv("FINGUARD_JWT_SECRET", "")
JWT_ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 8

password_hasher = PasswordHasher()
bearer_scheme = HTTPBearer(auto_error=False)

app = FastAPI(
    title="FinGuard API",
    description="API de visualisation des données financières et des alertes IA.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    email: str
    password: str


def require_auth(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentification requise.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not JWT_SECRET or not ADMIN_EMAIL:
        raise HTTPException(
            status_code=503,
            detail="Configuration d'authentification indisponible.",
        )

    try:
        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
        )
        if payload.get("sub", "").lower() != ADMIN_EMAIL.lower():
            raise HTTPException(status_code=401, detail="Session invalide.")
        return payload

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Session invalide ou expirée.",
            headers={"WWW-Authenticate": "Bearer"},
        )


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "application": "FinGuard API",
    }


@app.post("/api/auth/login")
def login(request: LoginRequest):
    if not ADMIN_EMAIL or not ADMIN_PASSWORD_HASH or not JWT_SECRET:
        raise HTTPException(
            status_code=503,
            detail="Configuration d'authentification incomplète.",
        )

    email_matches = request.email.strip().lower() == ADMIN_EMAIL.lower()

    try:
        password_matches = password_hasher.verify(
            ADMIN_PASSWORD_HASH,
            request.password,
        )
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        password_matches = False

    if not email_matches or not password_matches:
        raise HTTPException(
            status_code=401,
            detail="Adresse e-mail ou mot de passe incorrect.",
        )

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(hours=TOKEN_EXPIRE_HOURS)

    token = jwt.encode(
        {
            "sub": ADMIN_EMAIL,
            "iat": now,
            "exp": expires_at,
        },
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": TOKEN_EXPIRE_HOURS * 3600,
    }


@app.get("/api/metrics", dependencies=[Depends(require_auth)])
def get_metrics():
    try:
        return data_service.get_dashboard_metrics()
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Impossible de récupérer les indicateurs : {exc}",
        )


@app.get("/api/transactions", dependencies=[Depends(require_auth)])
def get_transactions():
    try:
        data = data_service.get_transactions_chart_data()
        return data.to_dict(orient="records")
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Impossible de récupérer les transactions : {exc}",
        )


@app.get("/api/risks", dependencies=[Depends(require_auth)])
def get_risks():
    try:
        data = data_service.get_risk_distribution_data()
        return data.to_dict(orient="records")
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Impossible de récupérer les scores de risque : {exc}",
        )


@app.get("/api/alerts", dependencies=[Depends(require_auth)])
def get_alerts():
    try:
        data = data_service.get_recent_alerts()
        return data.to_dict(orient="records")
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Impossible de récupérer les alertes : {exc}",
        )


@app.get("/api/components", dependencies=[Depends(require_auth)])
def get_components():
    try:
        return data_service.get_component_status()
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Impossible de vérifier les composants : {exc}",
        )

# ============================================================
# BLOCKCHAIN API
# ============================================================

from dashboard.services import blockchain_service


@app.get(
    "/api/blockchain/status",
    dependencies=[Depends(require_auth)]
)
def get_blockchain_status():
    try:
        return blockchain_service.get_blockchain_status()
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Impossible de récupérer le statut blockchain."
        )


@app.get(
    "/api/blockchain/proofs",
    dependencies=[Depends(require_auth)]
)
def get_blockchain_proofs():
    try:
        return blockchain_service.list_proofs()
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Impossible de récupérer les preuves blockchain."
        )


@app.post(
    "/api/blockchain/proofs/{alert_id}",
    dependencies=[Depends(require_auth)]
)
def register_blockchain_proof(alert_id: str):
    try:
        return blockchain_service.register_alert_proof(alert_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Impossible d'enregistrer la preuve blockchain."
        )


@app.get(
    "/api/blockchain/proofs/{alert_id}/verify",
    dependencies=[Depends(require_auth)]
)
def verify_blockchain_proof(alert_id: str):
    try:
        return blockchain_service.verify_alert_proof(alert_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Impossible de vérifier la preuve blockchain."
        )

