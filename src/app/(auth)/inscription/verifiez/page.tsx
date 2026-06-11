import Link from "next/link";
import type { Metadata } from "next";
import { Ticket } from "@/components/ui/Ticket";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.auth.verifyMetaTitle };
}

export default async function VerifiezPage() {
  const dict = await getDictionary();
  return (
    <Ticket
      eyebrow={dict.auth.verifyEyebrow}
      title={dict.auth.verifyTitle}
      ticketLabel={dict.auth.ticketLabel}
    >
      <p className="mb-4 text-sm leading-relaxed text-giga-ink/75">
        {dict.auth.verifyBody1}
      </p>
      <p className="mb-6 text-sm leading-relaxed text-giga-ink/60">
        {dict.auth.verifyBody2}
      </p>
      <Link
        href="/connexion"
        className="inline-block w-full rounded-lg bg-giga-red px-4 py-3 text-center font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
      >
        {dict.auth.verifyGoToLogin}
      </Link>
    </Ticket>
  );
}
