/**
 * Inline message block. Errors state what happened and (where possible) how to
 * fix it, in the interface's own voice — no apologies, no vagueness.
 */
export function Alert({
  variant = "error",
  children,
}: {
  variant?: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  const styles = {
    error: "border-giga-red/30 bg-giga-red/5 text-giga-red-dark",
    success: "border-green-600/30 bg-green-50 text-green-800",
    info: "border-black/10 bg-giga-cream text-giga-ink/80",
  }[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`mb-4 rounded-lg border px-3.5 py-3 text-sm ${styles}`}
    >
      {children}
    </div>
  );
}
