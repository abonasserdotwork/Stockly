import { useEffect, useState } from "react";
import { Bell, CheckCheck, LoaderCircle, X } from "lucide-react";
import notificationsService from "../../../services/notificationsService";
import { useLanguage } from "../../../hooks/useLanguage";

export default function NotificationCenter() {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-US";
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadNotifications() {
    try {
      const result = await notificationsService.getAll();
      setNotifications(result.data || []);
      setUnreadCount(result.unreadCount || 0);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    }
  }

  useEffect(() => {
    loadNotifications();

    const interval = window.setInterval(loadNotifications, 30000);
    return () => window.clearInterval(interval);
  }, []);

  async function handleOpen() {
    const nextOpen = !open;
    setOpen(nextOpen);

    if (nextOpen) {
      setLoading(true);
      await loadNotifications();
      setLoading(false);
    }
  }

  async function handleMarkRead(id) {
    try {
      await notificationsService.markRead(id);

      setNotifications((current) =>
        current.map((item) =>
          item._id === id ? { ...item, readAt: new Date() } : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update notification."
      );
    }
  }

  async function handleMarkAllRead() {
    try {
      await notificationsService.markAllRead();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          readAt: item.readAt || new Date(),
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update notifications."
      );
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`${t("Notifications")}${unreadCount ? `, ${t("Unread notifications: {{number}}", { number: unreadCount })}` : ""}`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted transition hover:bg-page hover:text-ink"
      >
        <Bell size={19} strokeWidth={1.8} />

        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label={t("Notifications")}
          className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-ink">{t("Notifications")}</h2>
              <p className="text-xs text-muted">
                {t("Unread notifications: {{number}}", { number: unreadCount })}
              </p>
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  title={t("Mark all as read")}
                  aria-label={t("Mark all as read")}
                  className="rounded-lg p-2 text-muted hover:bg-page hover:text-primary"
                >
                  <CheckCheck size={17} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("Close notifications")}
                className="rounded-lg p-2 text-muted hover:bg-page hover:text-ink"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="px-4 py-3 text-xs text-danger">
              {t(error)}
            </p>
          )}

          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted">
                <LoaderCircle size={17} className="animate-spin" />
                {t("Loading...")}
              </div>
            ) : notifications.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted">
                {t("You're all caught up. No notifications yet.")}
              </p>
            ) : (
              notifications.map((item) => (
                <article
                  key={item._id}
                  className={`border-b border-border px-4 py-3 last:border-0 ${
                    item.readAt ? "" : "bg-primary/5"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {!item.readAt && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-ink">
                        {t(item.title)}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-muted">
                        {t(item.message)}
                      </p>

                      <p className="mt-2 text-[11px] text-muted">
                        {new Date(item.createdAt).toLocaleString(locale)}
                      </p>

                      {!item.readAt && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(item._id)}
                          className="mt-2 text-xs font-semibold text-primary hover:underline"
                        >
                          {t("Mark as read")}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}