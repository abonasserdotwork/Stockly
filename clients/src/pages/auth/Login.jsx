import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "../../components/ui/AuthCard";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Button from "../../components/ui/Button";
import { loginSchema } from "../../schemas/authSchemas";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { useLanguage } from "../../hooks/useLanguage";

export default function Login() {
  const { t } = useLanguage();
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await login(data);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (error.response?.data?.code === "EMAIL_NOT_VERIFIED") {
        navigate("/verify-email", {
          replace: true,
          state: {
            email: data.email,
            notice: error.response.data.message,
            noticeIsError: !error.response.data.emailSent,
          },
        });
        return;
      }

      setServerError(getErrorMessage(error));
    }
  };

  return (
    <AuthCard title={t("Log in")} subtitle={t("Welcome back to Stockly")}>
      {location.state?.verificationSuccess && (
        <p
          role="status"
          className="mb-4 rounded-md bg-success-soft p-3 text-sm text-ink"
        >
          {t(location.state.verificationSuccess)}
        </p>
      )}
      <Alert>{serverError}</Alert>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label={t("Email")}
          type="email"
          placeholder={t("Enter your email")}
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordInput
          label={t("Password")}
          placeholder={t("Enter your password")}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" fullWidth loading={isSubmitting}>
          {t("Log in")}
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
        <Link
          to="/forgot-password"
          className="font-semibold text-primary hover:text-primary-hover"
        >
          {t("Forgot password?")}
        </Link>
      </div>

      <hr className="my-6 border-border" />

      <p className="text-center text-sm text-muted">
        {t("New to Stockly?")}{" "}
        <Link
          to="/register"
          className="font-semibold text-primary hover:text-primary-hover"
        >
          {t("Create an account")}
        </Link>
      </p>
    </AuthCard>
  );
}