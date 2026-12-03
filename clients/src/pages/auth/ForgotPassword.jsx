import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "../../components/ui/AuthCard";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Button from "../../components/ui/Button";
import { resetPasswordSchema } from "../../schemas/authSchemas";
import * as authService from "../../services/authService";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { useLanguage } from "../../hooks/useLanguage";

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const {
    register: registerResetField,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const requestCode = async (event) => {
    event.preventDefault();
    setBusyAction("request");
    setError("");
    setMessage("");
    try {
      const result = await authService.requestPasswordReset(email.trim());
      setMessage(result.message);
      setCodeRequested(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyAction("");
    }
  };

  const submitReset = async ({ password, confirmPassword }) => {
    setError("");
    setMessage("");
    setBusyAction("reset");
    try {
      const result = await authService.resetPassword({
        email: email.trim(),
        code,
        password,
        confirmPassword,
      });
      setMessage(result.message);
      setCompleted(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyAction("");
    }
  };

  return (
    <AuthCard title="Reset password" subtitle="Get a one-time code by email">
      <Alert>{error}</Alert>
      {message && (
        <p role="status" className="mb-4 rounded-md bg-success-soft p-3 text-sm text-ink">
          {t(message)}
        </p>
      )}

      {!completed && (
        <>
          <form onSubmit={requestCode} className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setCodeRequested(false);
                setCode("");
                setMessage("");
              }}
            />
            <Button type="submit" fullWidth loading={busyAction === "request"}>
              Send or resend reset code
            </Button>
          </form>

          {codeRequested && (
            <form
              onSubmit={handleResetSubmit(submitReset)}
              noValidate
              className="mt-5 space-y-4 border-t border-border pt-5"
            >
              <Input
                label="Six-digit code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              />
              <PasswordInput
                label="New password"
                autoComplete="new-password"
                error={resetErrors.password?.message}
                {...registerResetField("password")}
              />
              <PasswordInput
                label="Confirm new password"
                autoComplete="new-password"
                error={resetErrors.confirmPassword?.message}
                {...registerResetField("confirmPassword")}
              />
              <Button
                type="submit"
                fullWidth
                loading={busyAction === "reset"}
                disabled={code.length !== 6}
              >
                Reset password
              </Button>
            </form>
          )}
        </>
      )}

      {completed && (
        <Link
          to="/login"
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Continue to login
        </Link>
      )}
      {!completed && (
        <p className="mt-5 text-center text-sm text-muted">
          {t("Remembered it?")}{" "}
          <Link to="/login" className="font-semibold text-primary hover:text-primary-hover">
            {t("Log in")}
          </Link>
        </p>
      )}
    </AuthCard>
  );
}
