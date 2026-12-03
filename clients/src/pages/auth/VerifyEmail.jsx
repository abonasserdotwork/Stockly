import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../../components/ui/AuthCard";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import * as authService from "../../services/authService";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { useLanguage } from "../../hooks/useLanguage";

export default function VerifyEmail() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState(
    location.state?.noticeIsError ? location.state.notice : ""
  );
  const [message, setMessage] = useState(
    location.state?.noticeIsError ? "" : location.state?.notice || ""
  );
  const [busyAction, setBusyAction] = useState("");

  const updateEmail = (value) => {
    setEmail(value);
    setCode("");
    setError("");
    setMessage("");
  };

  const sendCode = async (event) => {
    event.preventDefault();
    setBusyAction("send");
    setError("");
    setMessage("");
    try {
      const result = await authService.resendEmailVerification(email.trim());
      setMessage(result.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyAction("");
    }
  };

  const submitCode = async (event) => {
    event.preventDefault();
    setBusyAction("verify");
    setError("");
    setMessage("");
    try {
      await authService.verifyEmail({ email: email.trim(), code });
      navigate("/login", {
        replace: true,
        state: { verificationSuccess: "Email verified successfully. You can now log in." },
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyAction("");
    }
  };

  return (
    <AuthCard title="Verify your email" subtitle="Enter the code sent to your inbox">
      <Alert>{error}</Alert>
      {message && (
        <p role="status" className="mb-4 rounded-md bg-success-soft p-3 text-sm text-ink">
          {t(message)}
        </p>
      )}

      <form onSubmit={sendCode} className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => updateEmail(event.target.value)}
        />
        <Button type="submit" fullWidth loading={busyAction === "send"}>
          Send or resend verification code
        </Button>
      </form>

      <form onSubmit={submitCode} className="mt-5 space-y-4 border-t border-border pt-5">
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
        <Button
          type="submit"
          fullWidth
          loading={busyAction === "verify"}
          disabled={code.length !== 6}
        >
          Verify email
        </Button>
      </form>
    </AuthCard>
  );
}
