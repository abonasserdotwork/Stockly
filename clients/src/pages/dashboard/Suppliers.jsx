import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { useSuppliers } from "../../hooks/useSuppliers";
import { getErrorMessage } from "../../utils/getErrorMessage";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import Toast from "../../components/ui/Toast";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { useLanguage } from "../../hooks/useLanguage";
import { useAuth } from "../../context/AuthContext"

const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20";

function SupplierForm({ supplier, existing, onSave, onClose }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: supplier?.name ?? "",
    contactName: supplier?.contactName ?? "",
    email: supplier?.email ?? "",
    phone: supplier?.phone ?? "",
    address: supplier?.address ?? "",
    isActive: supplier?.isActive ?? true,
  });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const nameRef = useRef(null);

  useEffect(() => nameRef.current?.focus(), []);

  const update = (field) => (event) =>
    setForm((current) => ({
      ...current,
      [field]:
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value,
    }));

  const submit = async (event) => {
    event.preventDefault();

    const name = form.name.trim();
    if (name.length < 2) {
      setError("Enter a supplier name with at least 2 characters.");
      return;
    }

    const duplicate = existing.some(
      (item) =>
        item.id !== supplier?.id &&
        item.name.trim().toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      setError("A supplier with this name already exists.");
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setError("Enter a valid email address.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      await onSave({
        name,
        contactName: form.contactName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        isActive: form.isActive,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">
            {t("Supplier name")}
          </span>
          <input
            ref={nameRef}
            placeholder={t("e.g. Cairo Food Supplies")}
            className={inputClass}
            value={form.name}
            onChange={update("name")}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-semibold">
            {t("Contact person")}
          </span>
          <input
            placeholder={t("e.g. Ahmed Hassan")}
            className={inputClass}
            value={form.contactName}
            onChange={update("contactName")}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-semibold">
            {t("Email")}
          </span>
          <input
            type="email"
            placeholder={t("e.g. sales@supplier.com")}
            className={inputClass}
            value={form.email}
            onChange={update("email")}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-semibold">
            {t("Phone")}
          </span>
          <input
            placeholder={t("e.g. +20 100 123 4567")}
            className={inputClass}
            value={form.phone}
            onChange={update("phone")}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-semibold">
            {t("Status")}
          </span>
          <select
            className={inputClass}
            value={form.isActive ? "active" : "inactive"}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                isActive: event.target.value === "active",
              }))
            }
          >
            <option value="active">{t("Active")}</option>
            <option value="inactive">{t("Inactive")}</option>
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">
            {t("Address")}
          </span>
          <textarea
            rows={3}
            placeholder={t("e.g. 12 Market Street, Cairo")}
            className={inputClass}
            value={form.address}
            onChange={update("address")}
          />
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-danger">{t(error)}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving
            ? "Saving..."
            : supplier?.id
              ? "Save changes"
              : "Add supplier"}
        </Button>
      </div>
    </form>
  );
}

export default function Suppliers() {
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  const {
    suppliers,
    isLoading,
    error,
    refresh,
    createSupplier,
    updateSupplier,
    deleteSupplier,
  } = useSuppliers();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return suppliers.filter((supplier) => {
      const matchesStatus =
        status === "all" ||
        (status === "active" ? supplier.isActive : !supplier.isActive);
      const haystack = [
        supplier.name,
        supplier.contactName,
        supplier.email,
        supplier.phone,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!search || haystack.includes(search));
    });
  }, [suppliers, query, status]);

  const handleSave = async (payload) => {
    if (editing?.id) {
      await updateSupplier(editing.id, payload);
      setMessage("Supplier updated");
    } else {
      await createSupplier(payload);
      setMessage("Supplier added");
    }
    setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleting?.id) return;
    try {
      await deleteSupplier(deleting.id);
      setMessage("Supplier deleted");
    } catch (err) {
      setMessage(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <section className="w-full p-4 text-ink sm:p-6">
      <header className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="mb-1 text-2xl font-bold">{t("Suppliers")}</h1>
          <p className="text-sm text-muted">
            {t("Manage the people and companies that supply your products.")}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setEditing({})}>{t("Add supplier")}</Button>
        )}
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <input
            type="search"
            aria-label={t("Search suppliers")}
            placeholder={t("Search suppliers")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={`${inputClass} sm:max-w-xs`}
          />
          <select
            aria-label={t("Filter supplier status")}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={`${inputClass} sm:w-40`}
          >
            <option value="all">{t("All statuses")}</option>
            <option value="active">{t("Active")}</option>
            <option value="inactive">{t("Inactive")}</option>
          </select>
          <span className="text-sm text-muted sm:ml-auto">
            {t("{{filtered}} of {{total}}", {
              filtered: filtered.length,
              total: suppliers.length,
            })}
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-4" aria-busy="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4">
            <ErrorState message={error} onRetry={refresh} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={Building2}
              title={
                suppliers.length
                  ? "No suppliers match these filters"
                  : "No suppliers yet"
              }
              message={
                suppliers.length
                  ? "Try a different search or status."
                  : "Add your first supplier to connect it with products."
              }
              action={
                suppliers.length ? (
                  <Button
                    onClick={() => {
                      setQuery("");
                      setStatus("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : isAdmin ? (
                  <Button onClick={() => setEditing({})}>Add supplier</Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="text-sm font-semibold text-muted">
                  <th className="px-4 py-3">{t("Supplier")}</th>
                  <th className="hidden px-4 py-3 lg:table-cell">
                    {t("Contact")}
                  </th>
                  <th className="hidden px-4 py-3 md:table-cell">
                    {t("Email / Phone")}
                  </th>
                  <th className="px-4 py-3">{t("Status")}</th>
                  {isAdmin && (
                    <th className="px-4 py-3 text-right">{t("Actions")}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((supplier) => (
                  <tr
                    key={supplier.id}
                    className="border-t border-border transition hover:bg-page"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold">{supplier.name}</p>
                      {supplier.address && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                          <MapPin size={12} /> {supplier.address}
                        </p>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-sm lg:table-cell">
                      {supplier.contactName || "—"}
                    </td>
                    <td className="hidden px-4 py-3 text-sm md:table-cell">
                      {supplier.email && (
                        <p className="flex items-center gap-1">
                          <Mail size={13} /> {supplier.email}
                        </p>
                      )}
                      {supplier.phone && (
                        <p className="mt-1 flex items-center gap-1 text-muted">
                          <Phone size={13} /> {supplier.phone}
                        </p>
                      )}
                      {!supplier.email && !supplier.phone && "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${supplier.isActive ? "bg-success-soft text-success" : "bg-page text-muted"}`}
                      >
                        {t(supplier.isActive ? "Active" : "Inactive")}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setEditing(supplier)}
                          className="mr-1 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold hover:bg-page"
                        >
                          {t("Edit")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(supplier)}
                          className="rounded-lg border border-danger px-3 py-1.5 text-sm font-semibold text-danger hover:bg-danger-soft"
                        >
                          {t("Delete")}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <Modal
          title={editing.id ? "Edit supplier" : "Add supplier"}
          size="lg"
          onClose={() => setEditing(null)}
        >
          <SupplierForm
            supplier={editing}
            existing={suppliers}
            onSave={handleSave}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete supplier" onClose={() => setDeleting(null)}>
          <p className="text-sm leading-6">
            {t('Delete "{{name}}"? This cannot be undone.', {
              name: deleting.name,
            })}
            {deleting.products_count > 0 &&
              ` ${t("{{number}} linked products will also be affected.", { number: deleting.products_count })}`}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <button
              type="button"
              onClick={handleDelete}
              className="h-11 rounded-md border border-danger bg-danger px-4 text-sm font-semibold text-white"
            >
              {t("Delete supplier")}
            </button>
          </div>
        </Modal>
      )}
      <Toast message={message} />
    </section>
  );
}
