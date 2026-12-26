
import { useState } from "react";
import {
  Settings as SettingsIcon,
  SlidersHorizontal,
  Bell,
  ShieldCheck,
  Server,
  Save,
  RotateCcw,
  UserRound,
  Globe,
  Palette,
  Database,
  BrainCircuit,
  Blocks,
  Radio,
  CheckCircle2,
  AlertCircle,
  LockKeyhole,
  Clock,
} from "lucide-react";

import { usePreferences } from "../../context/usePreferences.js";
import "./Settings.css";

const tabs = [
  { id: "general", label: "Général", key: "general", icon: SettingsIcon },
  { id: "detection", label: "Détection", key: "detection", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications", key: "notifications", icon: Bell },
  { id: "security", label: "Sécurité", key: "security", icon: ShieldCheck },
  { id: "system", label: "Système", key: "system", icon: Server },
];

function Settings() {
  const {
    settings,
    updateSetting,
    savePreferences,
    resetPreferences,
    t,
  } = usePreferences();

  const [activeTab, setActiveTab] = useState("general");
  const [saved, setSaved] = useState(false);

  const handleUpdate = (key, value) => {
    updateSetting(key, value);
    setSaved(false);
  };

  const saveSettings = () => {
    const success = savePreferences();
    setSaved(success);
  };

  const resetSettings = () => {
    resetPreferences();
    setSaved(false);
    setActiveTab("general");
  };

  const Toggle = ({ label, description, value, onChange }) => (
    <div className="settings-toggle-row">
      <div className="settings-toggle-info">
        <span className="settings-field-label">{label}</span>
        {description && (
          <span className="settings-field-description">
            {description}
          </span>
        )}
      </div>

      <button
        type="button"
        className={`settings-switch ${value ? "active" : ""}`}
        onClick={() => onChange(!value)}
        aria-pressed={value}
        aria-label={label}
      >
        <span />
      </button>
    </div>
  );

  const renderGeneral = () => (
    <>
      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <Globe size={19} />
        </div>
        <div>
          <h3>Informations générales</h3>
          <p>Configurez les informations principales de la plateforme.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Nom de l'application</label>
          <input
            type="text"
            value={settings.appName}
            onChange={(e) =>
              handleUpdate("appName", e.target.value)
            }
          />
        </div>

        <div className="settings-field">
          <label>{t("language")}</label>
          <select
            value={settings.language}
            onChange={(e) =>
              handleUpdate("language", e.target.value)
            }
          >
            <option value="Français">Français</option>
            <option value="English">English</option>
            <option value="العربية">العربية</option>
          </select>
        </div>

        <div className="settings-field">
          <label>{t("theme")}</label>
          <select
            value={settings.theme}
            onChange={(e) =>
              handleUpdate("theme", e.target.value)
            }
          >
            <option value="Clair">{t("light")}</option>
            <option value="Sombre">{t("dark")}</option>
            <option value="Automatique">{t("automatic")}</option>
            <option value="Océan">{t("ocean")}</option>
            <option value="Violet">{t("violet")}</option>
          </select>
        </div>
      </div>

      <div className="settings-divider" />

      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <UserRound size={19} />
        </div>
        <div>
          <h3>Profil administrateur</h3>
          <p>Informations du compte administrateur.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Nom du profil</label>
          <input
            type="text"
            value={settings.administrator}
            onChange={(e) =>
              handleUpdate("administrator", e.target.value)
            }
          />
        </div>

        <div className="settings-field">
          <label>Adresse e-mail</label>
          <input
            type="email"
            value={settings.email}
            onChange={(e) =>
              handleUpdate("email", e.target.value)
            }
          />
        </div>
      </div>
    </>
  );

  const renderDetection = () => (
    <>
      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <SlidersHorizontal size={19} />
        </div>
        <div>
          <h3>Configuration de la détection</h3>
          <p>Définissez les seuils utilisés pour classer les transactions.</p>
        </div>
      </div>

      <Toggle
        label="Détection automatique"
        description="Activer l'analyse automatique des transactions par le modèle."
        value={settings.automaticDetection}
        onChange={(value) =>
          handleUpdate("automaticDetection", value)
        }
      />

      <div className="settings-divider" />

      <div className="settings-threshold-card">
        <div className="settings-threshold-header">
          <div>
            <span className="settings-field-label">
              Seuil de risque moyen
            </span>
            <p>En dessous de ce seuil, le risque est considéré comme faible.</p>
          </div>
          <strong className="threshold-medium">
            {settings.mediumThreshold}
          </strong>
        </div>

        <input
          className="settings-range medium-range"
          type="range"
          min="1"
          max={settings.highThreshold - 1}
          value={settings.mediumThreshold}
          onChange={(e) =>
            handleUpdate("mediumThreshold", Number(e.target.value))
          }
        />

        <div className="settings-range-labels">
          <span>1</span>
          <span>{settings.highThreshold - 1}</span>
        </div>
      </div>

      <div className="settings-threshold-card">
        <div className="settings-threshold-header">
          <div>
            <span className="settings-field-label">
              Seuil de risque élevé
            </span>
            <p>À partir de ce seuil, une transaction est considérée à risque élevé.</p>
          </div>
          <strong className="threshold-high">
            {settings.highThreshold}
          </strong>
        </div>

        <input
          className="settings-range high-range"
          type="range"
          min={settings.mediumThreshold + 1}
          max="99"
          value={settings.highThreshold}
          onChange={(e) =>
            handleUpdate("highThreshold", Number(e.target.value))
          }
        />

        <div className="settings-range-labels">
          <span>{settings.mediumThreshold + 1}</span>
          <span>99</span>
        </div>
      </div>

      <div className="settings-risk-preview">
        <h4>Aperçu de la classification</h4>
        <div className="settings-risk-levels">
          <div className="risk-level low">
            <span>Faible</span>
            <strong>0 – {settings.mediumThreshold - 1}</strong>
          </div>
          <div className="risk-level medium">
            <span>Moyen</span>
            <strong>
              {settings.mediumThreshold} – {settings.highThreshold - 1}
            </strong>
          </div>
          <div className="risk-level high">
            <span>Élevé</span>
            <strong>{settings.highThreshold} – 100</strong>
          </div>
        </div>
      </div>

      <div className="settings-info-note">
        <AlertCircle size={17} />
        <p>
          Ces seuils modifient actuellement la configuration locale de
          l'interface. Ils devront être transmis au backend pour influencer
          réellement les alertes et les prédictions.
        </p>
      </div>
    </>
  );

  const renderNotifications = () => (
    <>
      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <Bell size={19} />
        </div>
        <div>
          <h3>Gestion des notifications</h3>
          <p>Choisissez les événements pour lesquels vous souhaitez être alerté.</p>
        </div>
      </div>

      <Toggle
        label="Notifications générales"
        description="Activer ou désactiver l'ensemble des notifications."
        value={settings.notifications}
        onChange={(value) =>
          handleUpdate("notifications", value)
        }
      />

      <div className="settings-divider" />

      <Toggle
        label="Transactions à risque élevé"
        description="Recevoir une alerte lorsqu'une transaction dépasse le seuil élevé."
        value={settings.highRiskAlerts}
        onChange={(value) =>
          handleUpdate("highRiskAlerts", value)
        }
      />

      <Toggle
        label="Transactions à risque moyen"
        description="Signaler les transactions nécessitant une surveillance."
        value={settings.mediumRiskAlerts}
        onChange={(value) =>
          handleUpdate("mediumRiskAlerts", value)
        }
      />

      <Toggle
        label="Alertes système"
        description="Recevoir des notifications sur les événements techniques."
        value={settings.systemAlerts}
        onChange={(value) =>
          handleUpdate("systemAlerts", value)
        }
      />

      {!settings.notifications && (
        <div className="settings-info-note">
          <AlertCircle size={17} />
          <p>Les notifications sont désactivées dans cette configuration.</p>
        </div>
      )}
    </>
  );

  const renderSecurity = () => (
    <>
      <div className="settings-section-heading">
        <div className="settings-section-icon">
          <LockKeyhole size={19} />
        </div>
        <div>
          <h3>Sécurité du compte</h3>
          <p>Paramètres de sécurité et de gestion des sessions.</p>
        </div>
      </div>

      <Toggle
        label="Authentification à deux facteurs"
        description="Option de configuration. Nécessite une intégration avec le service d'authentification."
        value={settings.twoFactor}
        onChange={(value) =>
          handleUpdate("twoFactor", value)
        }
      />

      <div className="settings-divider" />

      <div className="settings-field settings-session-field">
        <label>
          <Clock size={16} />
          Durée de session
        </label>

        <select
          value={settings.sessionDuration}
          onChange={(e) =>
            handleUpdate("sessionDuration", e.target.value)
          }
        >
          <option value="15">15 minutes</option>
          <option value="30">30 minutes</option>
          <option value="60">1 heure</option>
          <option value="120">2 heures</option>
        </select>

        <span className="settings-field-description">
          La durée devra être appliquée par le système d'authentification.
        </span>
      </div>

      <div className="settings-security-note">
        <ShieldCheck size={22} />
        <div>
          <strong>Protection de la plateforme</strong>
          <p>
            La configuration de cet écran ne remplace pas les contrôles
            de sécurité du backend. Les droits d'accès et les sessions
            devront être gérés côté serveur.
          </p>
        </div>
      </div>
    </>
  );

  const renderSystem = () => {
    const services = [
      {
        name: "Modèle Machine Learning",
        detail: "Service de détection des fraudes",
        icon: BrainCircuit,
      },
      {
        name: "Blockchain",
        detail: "Registre des preuves",
        icon: Blocks,
      },
      {
        name: "Base de données",
        detail: "Stockage des transactions",
        icon: Database,
      },
      {
        name: "Streaming",
        detail: "Traitement des événements en temps réel",
        icon: Radio,
      },
    ];

    return (
      <>
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Server size={19} />
          </div>
          <div>
            <h3>État des services</h3>
            <p>Vue indicative des composants techniques de FinGuard AI.</p>
          </div>
        </div>

        <div className="settings-demo-banner">
          <AlertCircle size={18} />
          <span>
            Mode démonstration : les états affichés ne proviennent pas
            encore des services réels.
          </span>
        </div>

        <div className="settings-services-grid">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <div className="settings-service-card" key={service.name}>
                <div className="settings-service-icon">
                  <Icon size={21} />
                </div>

                <div className="settings-service-info">
                  <strong>{service.name}</strong>
                  <span>{service.detail}</span>
                  <small>
                    <span className="demo-status-dot" />
                    En attente d'intégration
                  </small>
                </div>
              </div>
            );
          })}
        </div>

        <div className="settings-info-note">
          <AlertCircle size={17} />
          <p>
            Les états réels seront récupérés depuis les API de la base
            de données, du modèle ML, de la blockchain et du système de
            streaming lorsque le backend sera connecté.
          </p>
        </div>
      </>
    );
  };

  const renderActiveContent = () => {
    switch (activeTab) {
      case "general":
        return renderGeneral();
      case "detection":
        return renderDetection();
      case "notifications":
        return renderNotifications();
      case "security":
        return renderSecurity();
      case "system":
        return renderSystem();
      default:
        return renderGeneral();
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-page-header">
        <div>
          <div className="settings-title-line">
            <SettingsIcon size={23} />
            <h2>{t("settings")}</h2>
          </div>
          <p>
            Gérez la configuration et les préférences de FinGuard AI.
          </p>
        </div>

        <div className="settings-header-actions">
          <button
            type="button"
            className="settings-reset-button"
            onClick={resetSettings}
          >
            <RotateCcw size={16} />
            {t("reset")}
          </button>

          <button
            type="button"
            className="settings-save-button"
            onClick={saveSettings}
          >
            <Save size={16} />
            {t("save")}
          </button>
        </div>
      </div>

      {saved && (
        <div className="settings-success-message">
          <CheckCircle2 size={17} />
          Les paramètres ont été enregistrés sur cet appareil.
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <span className="settings-sidebar-label">CONFIGURATION</span>

          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                <span>{t(tab.key)}</span>
              </button>
            );
          })}
        </aside>

        <main className="settings-content">
          <div className="settings-content-header">
            <div>
              <h3>{t(activeTab)}</h3>
              <p>Configuration de votre espace FinGuard AI</p>
            </div>
            <div className="settings-content-icon">
              <Palette size={19} />
            </div>
          </div>

          <div className="settings-content-body">
            {renderActiveContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;
