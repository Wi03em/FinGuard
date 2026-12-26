
import {
  ShieldCheck,
  LayoutDashboard,
  Bell,
  Share2,
  BrainCircuit,
  Link2,
  FlaskConical,
  Settings,
  CircleUserRound,
  Users,
} from "lucide-react";

import { usePreferences } from "../../context/usePreferences.js";

const menuItems = [
  { id: "overview", key: "home", icon: LayoutDashboard },
  { id: "accounts", key: "accounts", icon: Users },
  { id: "alerts", key: "alerts", icon: Bell, badge: 37 },
  { id: "network", key: "network", icon: Share2 },
  { id: "analysis", key: "analysis", icon: BrainCircuit },
  { id: "blockchain", key: "blockchain", icon: Link2 },
  { id: "simulator", key: "simulator", icon: FlaskConical },
  { id: "settings", key: "settings", icon: Settings },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { t } = usePreferences();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={23} strokeWidth={1.8} />
        </div>
        <span>FinGuard AI</span>
      </div>

      <div className="sidebar-divider" />

      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
            >
              <span className="nav-item-left">
                <Icon
                  className="nav-icon"
                  size={16}
                  strokeWidth={1.8}
                />
                <span className="nav-label">{t(item.key)}</span>
              </span>

              {item.badge !== undefined && (
                <span className="nav-badge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-profile">
        <div className="profile-avatar">
          <CircleUserRound size={25} />
        </div>

        <div className="profile-information">
          <strong>{t("investigator")}</strong>
          <span>
            <i className="online-indicator" />
            {t("online")}
          </span>
        </div>
      </div>
    </aside>
  );
}
