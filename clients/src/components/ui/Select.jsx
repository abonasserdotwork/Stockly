import { forwardRef, useId } from "react";
import { AlertCircle } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage";

const Select = forwardRef(function Select(
  { label, error, className = "", id, children, ...props },
  ref
) {
  const autoId = useId();
  const { t } = useLanguage();
  const selectId = id || autoId;
  const errorId = `${selectId}-error`;

  return (
    <div className={className}>
      <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
        {t(label)}
      </label>
      <select
        ref={ref}
        id={selectId}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        className={`h-11 w-full rounded-md border bg-surface px-3 text-sm text-ink
          focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary
          ${error ? "border-danger" : "border-border"}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-danger">
          <AlertCircle className="mt-px h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          {t(error)}
        </p>
      )}
    </div>
  );
});

export default Select;