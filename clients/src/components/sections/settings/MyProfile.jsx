
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  UserRound,
  Mail,
  Save,
  Trash2,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import profileService from "../../../services/profileService";
import { useLanguage } from "../../../hooks/useLanguage";

const API_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function getAvatarUrl(url) {
  if (!url) return "";
  return url.startsWith("http") ? url : `${API_ORIGIN}${url}`;
}

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

export default function MyProfile() {
  const { t } = useLanguage();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);

  const [preview, setPreview] = useState("");
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setEmail(user?.email || "");
  }, [user?.name, user?.email]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const avatarUrl = preview || getAvatarUrl(user?.avatarUrl);

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    clearMessages();

    if (name.trim().length < 3) {
      setError("Your name must contain at least 3 characters.");
      return;
    }

    setSaving(true);

    try {
      const result = await profileService.updateProfile({
        name: name.trim(),
      });

      updateUser(result.user);
      setMessage("Your profile was updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    clearMessages();

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("The image must be smaller than 2 MB.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);

    try {
      const result = await profileService.uploadAvatar(file);

      updateUser(result.user);
      setMessage("Profile picture updated successfully.");

      setPreview((current) => {
        if (current) URL.revokeObjectURL(current);
        return "";
      });
    } catch (err) {
      setPreview((current) => {
        if (current) URL.revokeObjectURL(current);
        return "";
      });
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleImageRemove = async () => {
    if (!user?.avatarUrl) return;

    clearMessages();
    setRemoving(true);

    try {
      const result = await profileService.removeAvatar();

      updateUser(result.user);
      setPreview("");
      setMessage("Profile picture removed successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRemoving(false);
    }
  };

  const handleEmailEdit = () => {
    navigate("/dashboard/settings/profile/email", {
      state: { email },
    });
  };

  if (!user) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <LoaderCircle className="mx-auto animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted">
          {t("Loading profile...")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-ink">
          {t("My Profile")}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {t("Update your personal information and profile picture.")}
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/20 bg-success-soft p-3 text-sm text-ink"
        >
          <CheckCircle2 size={18} className="shrink-0 text-success" />
          {t(message)}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/20 bg-danger-soft p-3 text-sm text-ink"
        >
          <AlertCircle size={18} className="shrink-0 text-danger" />
          {t(error)}
        </div>
      )}

      {/* Profile picture */}
      <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-primary" />
            <h3 className="font-bold text-ink">
              {t("Profile picture")}
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted">
            {t("Your picture appears in the dashboard header.")}
          </p>
        </div>

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-page text-2xl font-bold text-primary">
            {avatarUrl && failedAvatarUrl !== avatarUrl ? (
              <img
                src={avatarUrl}
                alt={t("Profile")}
                className="h-full w-full object-cover"
                onError={() => setFailedAvatarUrl(avatarUrl)}
              />
            ) : (
              getInitials(user.name)
            )}
          </div>

          <div className="flex-1">
            <p className="font-semibold text-ink">
              {user.name}
            </p>
            <p className="mt-1 text-sm text-muted">
              {t("JPG, PNG or WEBP · Maximum 2 MB")}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={uploading || removing}
                onClick={() => fileInput.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
              >
                {uploading ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Camera size={16} />
                )}
                {t(user.avatarUrl ? "Change picture" : "Upload picture")}
              </button>

              {user.avatarUrl && (
                <button
                  type="button"
                  disabled={uploading || removing}
                  onClick={handleImageRemove}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:opacity-50"
                >
                  {removing ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                  {t("Remove")}
                </button>
              )}
            </div>

            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>
        </div>
      </section>

      {/* Personal information */}
      <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <UserRound size={18} className="text-primary" />
            <h3 className="font-bold text-ink">
              {t("Personal information")}
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted">
            {t("Keep your account information up to date.")}
          </p>
        </div>

        <form
          onSubmit={handleProfileSave}
          className="space-y-5 p-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="profile-name"
              className="block text-sm font-semibold text-ink"
            >
              {t("Full name")}
            </label>

            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              minLength={3}
              maxLength={80}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              placeholder={t("Your full name")}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="profile-email"
              className="block text-sm font-semibold text-ink"
            >
              {t("Email address")}
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="profile-email"
                type="email"
                readOnly
                value={email}
                className={`${inputClass} bg-page`}
              />

              <button
                type="button"
                onClick={handleEmailEdit}
                className="h-11 shrink-0 rounded-lg border border-border px-4 text-sm font-semibold text-primary transition hover:bg-page"
              >
                {t("Change email")}
              </button>
            </div>

            <p className="text-xs text-muted">
              {t("Changing your email requires verification of the new address.")}
            </p>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <button
              type="submit"
              disabled={
                saving ||
                name.trim().length < 3 ||
                name.trim() === user.name
              }
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {t("Save changes")}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
