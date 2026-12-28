import { useState } from "react";

import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Fingerprint,
} from "lucide-react";

import "./Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!email.trim() || !password) {
      setMessage("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setLoading(true);
      await onLogin({ email: email.trim(), password });
    } catch (error) {
      setMessage(error.message || "Échec de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setMessage(
      "La récupération du mot de passe n'est pas encore disponible."
    );
  };

  return (
    <div className="login-page">
      <div className="login-background-decoration decoration-one" />
      <div className="login-background-decoration decoration-two" />

      <div className="login-container">
        <div className="login-brand">
          <div className="login-logo">
            <ShieldCheck size={30} strokeWidth={1.8} />
          </div>

          <div>
            <h1>
              FinGuard <span>AI</span>
            </h1>
            <p>Intelligent Fraud Detection</p>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-heading">
            <div className="login-heading-icon">
              <Fingerprint size={25} />
            </div>

            <h2>Bienvenue</h2>
            <p>
              Connectez-vous à votre espace sécurisé de surveillance
              antifraude.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="login-email">Adresse e-mail</label>

              <div className="login-input-wrapper">
                <Mail size={18} />

                <input
                  id="login-email"
                  type="email"
                  placeholder="nom@entreprise.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="login-field">
              <div className="login-password-label">
                <label htmlFor="login-password">Mot de passe</label>

                <button
                  type="button"
                  className="login-forgot-button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <div className="login-input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Entrez votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {message && (
              <div className="login-message" role="alert">
                <AlertCircle size={17} />
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              <span>{loading ? "Connexion en cours..." : "Se connecter"}</span>
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-security-note">
            <ShieldCheck size={17} />
            <span>
              Connexion réservée aux utilisateurs autorisés
            </span>
          </div>
        </div>

        <div className="login-footer">
          <span>© 2026 FinGuard AI</span>
          <span>Fraud Detection & Monitoring Platform</span>
        </div>
      </div>
    </div>
  );
}
