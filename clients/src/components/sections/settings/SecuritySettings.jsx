import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  KeyRound,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import settingsService from "../../../services/settingsService";
import { useLanguage } from "../../../hooks/useLanguage";

function PasswordField({ label, value, onChange, autoComplete }) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-ink">{t(label)}</label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full rounded-lg border border-border bg-surface px-3 pr-11 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={t(visible ? "Hide password" : "Show password")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function SecuritySettings() {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSignOut() {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("Your new password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("Choose a password different from your current password.");
      return;
    }

    setLoading(true);

    try {
      await settingsService.changePassword({
        currentPassword,
        newPassword,
      });

      setSuccess("Password changed. Please sign in again.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      await logout();
      window.location.assign("/login");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to change your password.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-ink">{t("Security")}</h2>
        <p className="mt-1 text-sm text-muted">
          {t("Protect your Stockly account and manage your password.")}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-2 rounded-lg bg-danger-soft p-3 text-sm text-ink"
        >
          <AlertCircle size={18} className="shrink-0 text-danger" />
          {t(error)}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex gap-2 rounded-lg bg-success-soft p-3 text-sm text-ink"
        >
          <CheckCircle2 size={18} className="shrink-0 text-success" />
          {t(success)}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-primary" />
            <h3 className="font-bold text-ink">{t("Change password")}</h3>
          </div>
          <p className="mt-1 text-xs text-muted">
            {t("Use a strong password that you do not use elsewhere.")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <PasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
          />

          <PasswordField
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
          />

          <p className="text-xs text-muted">
            {t("Use at least 6 characters. A longer, unique password is recommended.")}
          </p>

          <PasswordField
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />

          <div className="flex items-start gap-2 rounded-lg bg-page p-3 text-xs leading-5 text-muted">
            <ShieldCheck size={17} className="mt-0.5 shrink-0 text-primary" />
            {t("Changing your password signs you out so you can sign in again with your new credentials.")}
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <button
              type="submit"
              disabled={
                loading || !currentPassword || !newPassword || !confirmPassword
              }
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <ShieldCheck size={17} />
              )}
              {t("Update password")}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold text-danger transition hover:bg-danger-soft"
          >
            <LogOut size={17} />
            {t("Sign out")}
          </button>
          <div>
            <h3 className="font-bold text-ink">{t("Session security")}</h3>
            <p className="mt-1 text-sm leading-5 text-muted">
              {t("Stockly uses short-lived access tokens and a refresh-token cookie to maintain your session.")}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
