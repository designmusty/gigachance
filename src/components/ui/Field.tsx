/**
 * Labeled text input. Server-safe (no client hooks) so it can live inside
 * either server or client form components. The label is always present for
 * accessibility; errors are surfaced by the parent via <Alert />.
 */
export function Field({
  label,
  name,
  type = "text",
  required = false,
  autoComplete,
  placeholder,
  defaultValue,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  defaultValue?: string;
  hint?: string;
}) {
  const id = `field-${name}`;
  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-giga-ink"
      >
        {label}
        {required ? <span className="ml-0.5 text-giga-red">*</span> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-giga-ink outline-none transition focus:border-giga-red focus:ring-2 focus:ring-giga-red/20"
      />
      {hint ? <p className="mt-1 text-xs text-giga-ink/55">{hint}</p> : null}
    </div>
  );
}
