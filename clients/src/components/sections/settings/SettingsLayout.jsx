
import { NavLink, Outlet } from "react-router-dom";
import { UserRound, Mail, ChevronRight, Settings2 } from "lucide-react";
import { useLanguage } from "../../../hooks/useLanguage";

const settingsLinks = [
  {
    name: "My Profile",
    description: "Personal information and profile picture",
    path: "/dashboard/settings/profile",
    icon: UserRound,
  },
  {
    name: "Email Verification",
    description: "Verify a new email address",
    path: "/dashboard/settings/profile/email",
    icon: Mail,
  },
];

export default function SettingsLayout() {
  const { t } = useLanguage();

  return (
    <main className="w-full min-w-0 p-4 sm:p-6 lg:p-8">
      <header className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-primary">
          <Settings2 size={17} />
          <span className="text-xs font-bold uppercase tracking-[0.15em]">
            {t("Account management")}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-ink">
          {t("Settings")}
        </h1>

        <p className="mt-1 text-sm text-muted">
          {t("Manage your account information and preferences.")}
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              {t("Personal settings")}
            </h2>
          </div>

          <nav className="space-y-1 p-2">
            {settingsLinks.map(({ name, description, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg p-3 transition ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-page hover:text-ink"
                  }`
                }
              >
                <Icon size={19} className="shrink-0" />

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {t(name)}
                  </span>
                  <span className="mt-0.5 block text-xs opacity-75">
                    {t(description)}
                  </span>
                </span>

                <ChevronRight size={16} className="shrink-0 opacity-50" />
              </NavLink>
            ))}
          </nav>
        </aside>

        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </main>
  );
}
