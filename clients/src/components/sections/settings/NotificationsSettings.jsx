
import { useEffect, useState } from "react";
import {
  Bell,
  Package,
  ShoppingCart,
  AlertTriangle,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import settingsService from "../../../services/settingsService";
import { useLanguage } from "../../../hooks/useLanguage";

const options = [
  {
    key: "lowStockAlerts",
    title: "Low-stock alerts",
    description: "Get notified when products reach their reorder level.",
    icon: AlertTriangle,
  },
  {
    key: "stockActivity",
    title: "Stock activity",
    description: "Get notified when stock is added, removed, or adjusted.",
    icon: Package,
  },
  {
    key: "salesActivity",
    title: "Sales activity",
    description: "Get notified when a sale is completed or cancelled.",
    icon: ShoppingCart,
  },
  {
    key: "productActivity",
    title: "Product activity",
    description: "Get notified when products are created, updated, archived, or restored.",
    icon: Bell,
  },
];

export default function NotificationsSettings() {
  const { t } = useLanguage();
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    settingsService.getNotifications()
      .then((data) => {
        if (active) setPreferences(data.preferences);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load notification preferences."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleToggle(key) {
    const previous = preferences;
    const next = { ...preferences, [key]: !preferences[key] }; // All preferences remain the same except the one being toggled

    setPreferences(next);
    setSavingKey(key);
    setError("");
    setSuccess("");

    try {
      const result = await settingsService.updateNotifications(next);
      setPreferences(result.preferences);
      setSuccess("Notification preferences saved.");
    } catch (err) {
      setPreferences(previous);
      setError(
        err.response?.data?.message ||
        "Unable to save this preference."
      );
    } finally {
      setSavingKey("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-ink">{t("Notifications")}</h2>
        <p className="mt-1 text-sm text-muted">
          {t("Choose which updates you want to receive.")}
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-ink">
          {t(error)}
        </p>
      )}

      {success && (
        <p role="status" className="flex items-center gap-2 rounded-lg bg-success-soft p-3 text-sm text-ink">
          <CheckCircle2 size={17} className="text-success" />
          {t(success)}
        </p>
      )}

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface p-8 text-sm text-muted">
          <LoaderCircle size={18} className="animate-spin" />
          {t("Loading preferences...")}
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
          <div className="border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-primary" />
              <h3 className="font-bold text-ink">{t("Notification preferences")}</h3>
            </div>
          </div>

          <div className="divide-y divide-border">
            {options.map(({ key, title, description, icon: Icon }) => (
              <div
                key={key}
                className="flex items-center justify-between gap-4 px-5 py-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-page p-2 text-primary">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-ink">
                      {t(title)}
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {t(description)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={!!preferences?.[key]}
                  aria-label={t(title)}
                  disabled={!!savingKey}
                  onClick={() => handleToggle(key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    preferences?.[key] ? "bg-primary" : "bg-border"
                  } disabled:opacity-50`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                      preferences?.[key] ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
