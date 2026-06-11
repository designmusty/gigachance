import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Ticket } from "@/components/ui/Ticket";
import { InscriptionForm } from "@/components/auth/InscriptionForm";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.auth.signupMetaTitle,
    description: dict.auth.signupMetaDescription,
  };
}

export default async function InscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const dict = await getDictionary();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/compte");

  const { ref } = await searchParams;

  return (
    <Ticket
      eyebrow={dict.auth.signupEyebrow}
      title={dict.auth.signupTitle}
      ticketLabel={dict.auth.ticketLabel}
      footer={
        <span>
          {dict.auth.signupFooterText}{" "}
          <Link
            href="/connexion"
            className="font-semibold text-giga-red underline underline-offset-2"
          >
            {dict.auth.signupFooterLink}
          </Link>
        </span>
      }
    >
      <p className="mb-5 text-sm text-giga-ink/70">
        {dict.auth.signupIntroBefore}
        <strong>{dict.auth.signupIntroBold}</strong>
        {dict.auth.signupIntroAfter}
      </p>
      <InscriptionForm refCode={ref} dict={dict.auth} />
    </Ticket>
  );
}
