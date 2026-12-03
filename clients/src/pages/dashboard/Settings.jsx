
import { useLocation, useSearchParams } from "react-router-dom";
import {
  UserRound,
  Bell,
  ShieldCheck,
  Settings2,
} from "lucide-react";

import MyProfile from "../../components/sections/settings/MyProfile";
import EmailVerification from "../../components/sections/settings/EmailVerification";
import NotificationsSettings from "../../components/sections/settings/NotificationsSettings";
import SecuritySettings from "../../components/sections/settings/SecuritySettings";
import { useLanguage } from "../../hooks/useLanguage";

const tabs = [
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
];

export default function Settings() {
  const { t } = useLanguage();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isEmailVerification = location.pathname.endsWith("/profile/email");
  const requestedTab = searchParams.get("tab");
  const activeTab = tabs.some(({ id }) => id === requestedTab)
    ? requestedTab
    : "profile";

  if (isEmailVerification) {
    return (
      <div className="mx-auto w-full max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <EmailVerification />
      </div>
    );
  }

  const activeContent = {
    profile: <MyProfile />,
    notifications: <NotificationsSettings />,
    security: <SecuritySettings />,
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <div className="mb-2 flex items-center gap-2 text-primary">
          <Settings2 size={17} />
          <span className="text-xs font-bold uppercase tracking-[0.15em]">
            {t("Account management")}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-ink">{t("Settings")}</h1>
        <p className="mt-1 text-sm text-muted">
          {t("Manage your profile, notifications, and account security.")}
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-border bg-surface p-2 shadow-card">
          <nav aria-label={t("Settings sections")} className="space-y-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSearchParams({ tab: id })}
                aria-current={activeTab === id ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
                  activeTab === id
                    ? "bg-primary/10 text-primary"
                    : "text-muted hover:bg-page hover:text-ink"
                }`}
              >
                <Icon size={19} />
                {t(label)}
              </button>
            ))}
          </nav>
        </aside>

        <section className="min-w-0" aria-live="polite">
          {activeContent[activeTab]}
        </section>
      </div>
    </div>
  );
}
