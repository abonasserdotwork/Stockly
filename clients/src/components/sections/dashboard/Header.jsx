import { PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import NotificationCenter from "./NotificationCenter";
import LanguageToggle from "../../ui/LanguageToggle";
import ThemeToggle from "../../ui/ThemeToggle";
import { useLanguage } from "../../../hooks/useLanguage";

const API_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function getAvatarUrl(url) {
  if (!url) return "";

  return url.startsWith("http") ? url : `${API_ORIGIN}${url}`;
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

export default function Header({ sidebarCollapsed = false, onToggleSidebar }) {
  const { user, role } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const avatarUrl = getAvatarUrl(user?.avatarUrl);
  const toggleLabel = t(sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar");

  return (
    <header className="flex h-16 min-w-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-5">
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={toggleLabel}
        title={toggleLabel}
        aria-expanded={!sidebarCollapsed}
        aria-controls="dashboard-sidebar"
        className="hidden h-10 w-10 items-center justify-center rounded-lg text-muted transition hover:bg-page hover:text-ink md:inline-flex"
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen size={19} strokeWidth={1.8} />
        ) : (
          <PanelLeftClose size={19} strokeWidth={1.8} />
        )}
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
        <NotificationCenter />

        <button
          type="button"
          onClick={() => navigate("/dashboard/sales")}
          className="hidden h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover sm:inline-flex"
        >
          <Plus size={16} strokeWidth={2.5} />
          {t("New Order")}
        </button>

        <button
          type="button"
          onClick={() => navigate("/dashboard/settings")}
          className="flex items-center gap-2 rounded-lg p-1 text-left transition hover:bg-page"
          aria-label={t("Open account settings")}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-page text-sm font-bold text-primary">
            {avatarUrl && failedAvatarUrl !== avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${user.name}'s profile`}
                className="h-full w-full object-cover"
                onError={() => setFailedAvatarUrl(avatarUrl)}
              />
            ) : (
              getInitials(user?.name)
            )}
          </div>

          <div className="hidden min-w-0 lg:block">
            <p className="whitespace-nowrap text-xs font-semibold leading-4 text-ink">
              {user?.name || t("Account")}
            </p>
            <p className="mt-0.5 whitespace-nowrap text-xs leading-4 text-muted capitalize">
              {role || t("User")}
            </p>
          </div>
        </button>
        <ThemeToggle />
        <LanguageToggle />
      </div>
    </header>
  );
}