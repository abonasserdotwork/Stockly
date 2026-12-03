
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import profileService from "../../../services/profileService";
import { useLanguage } from "../../../hooks/useLanguage";

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export default function EmailVerification() {
  const { t } = useLanguage();
  const { user, updateUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    location.state?.email || user?.email || ""
  );

  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const sendCode = async (event) => {
    event.preventDefault();
    setSending(true);
    setMessage("");
    setError("");

    try {
      const result = await profileService.requestEmailChange(
        email.trim().toLowerCase()
      );

      setCodeSent(true);
      setMessage(result.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send the verification code."
      );
    } finally {
      setSending(false);
    }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    setVerifying(true);
    setMessage("");
    setError("");

    try {
      const result = await profileService.verifyEmailChange(code);

      updateUser(result.user);
      setMessage("Your email has been verified successfully.");

      navigate("/dashboard/settings/profile", {
        replace: true,
        state: { emailVerified: true },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Email verification failed."
      );
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
      <div className="border-b border-border p-5">
        <button
          type="button"
          onClick={() => navigate("/dashboard/settings/profile")}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-primary"
        >
          <ArrowLeft size={16} />
          {t("Back to My Profile")}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink">
              {t("Verify email address")}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {t("Securely update your Stockly account email.")}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {message && (
          <div
            role="status"
            className="flex gap-2 rounded-lg border border-success/20 bg-success-soft p-3 text-sm text-ink"
          >
            <CheckCircle2 size={18} className="shrink-0 text-success" />
            {t(message)}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex gap-2 rounded-lg border border-danger/20 bg-danger-soft p-3 text-sm text-ink"
          >
            <AlertCircle size={18} className="shrink-0 text-danger" />
            {t(error)}
          </div>
        )}

        <form onSubmit={sendCode} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="new-email"
              className="block text-sm font-semibold text-ink"
            >
              {t("New email address")}
            </label>

            <input
              id="new-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setCodeSent(false);
                setCode("");
              }}
              className={inputClass}
              placeholder={t("you@example.com")}
            />
          </div>

          <button
            type="submit"
            disabled={
              sending ||
              !email.trim() ||
              email.trim().toLowerCase() === user?.email?.toLowerCase()
            }
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Mail size={17} />
            )}
            {t("Send verification code")}
          </button>
        </form>

        {codeSent && (
          <form
            onSubmit={verifyCode}
            className="space-y-4 border-t border-border pt-5"
          >
            <div>
              <h3 className="font-bold text-ink">
                {t("Enter your verification code")}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {t("Check your inbox for the six-digit code sent to")}{" "}
                <strong className="break-all text-ink">{email}</strong>.
              </p>
            </div>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) =>
                setCode(
                  event.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
              placeholder="000000"
              className={`${inputClass} text-center text-xl font-bold tracking-[0.5em]`}
            />

            <button
              type="submit"
              disabled={verifying || code.length !== 6}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifying && (
                <LoaderCircle size={17} className="animate-spin" />
              )}
              {t("Verify and update email")}
            </button>
          </form>
        )}

        <div className="rounded-lg bg-page p-3 text-xs leading-5 text-muted">
          <ShieldCheck size={16} className="mb-1 text-primary" />
          {t("Your current email remains active until the new email is successfully verified.")}
        </div>
      </div>
    </div>
  );
}
