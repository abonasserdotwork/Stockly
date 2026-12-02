import { Search, Bell, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";

const API_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function getAvatarUrl(url) {
  if (!url) return "";

  return url.startsWith("http") ? url : `${API_ORIGIN}${url}`;
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

export default function Header() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const avatarUrl = getAvatarUrl(user?.avatarUrl);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }
  return (
    <header className="flex h-16 min-w-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-5">
      <label className="relative min-w-0 flex-1 sm:max-w-md">
        <span className="sr-only">Search products or suppliers</span>
        <Search
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          placeholder="Search products or suppliers..."
          className="h-10 w-full rounded-lg border border-border bg-page/50 pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-muted/80 focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10"
        />
      </label>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted transition hover:bg-page hover:text-ink"
        >
          <Bell size={18} strokeWidth={1.8} />

          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-surface">
            3
          </span>
        </button>

        <button
          type="button"
          className="hidden h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover sm:inline-flex"
        >
          <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
          <span>New Order</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-2 rounded-lg p-1 text-left transition hover:bg-page"
          aria-label="User profile: Bloom & Timber Craft Co., Inventory Admin"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-page text-sm font-bold text-primary">
            {avatarUrl && failedAvatarUrl !== avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${user.name}'s profile`}
                className="h-full w-full object-cover"
                onError={() => setFailedAvatarUrl(avatarUrl)}
              />
            ) : (
              getInitials(user?.name)
            )}
          </div>

          <div className="hidden min-w-0 lg:block">
            <p className="whitespace-nowrap text-xs font-semibold leading-4 text-ink capitalize">
              {user?.name}
            </p>
            <p className="mt-0.5 whitespace-nowrap text-xs leading-4 text-muted">
              {role === "admin" ? "Admin" : "User"}
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg p-1 text-left transition hover:bg-page"
          aria-label="Log out"
        >
          Log out
          <span className="sr-only">Log out</span>
          <LogOut size={18} strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}
