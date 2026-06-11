import Link from "next/link";
import { getDictionary } from "@/lib/i18n";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dict = await getDictionary();
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
      {/* subtle confetti-dot atmosphere, gold kept faint and out of the way */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(204,20,20,0.06) 1.5px, transparent 1.6px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative flex w-full flex-col items-center">
        {children}
        <p className="mt-8 text-center text-xs text-giga-ink/50">
          <Link href="/" className="underline underline-offset-2">
            {dict.auth.backHome}
          </Link>{" "}
          · {dict.auth.footerLocation}
        </p>
      </div>
    </main>
  );
}
