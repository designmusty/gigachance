import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Ticket } from "@/components/ui/Ticket";
import { ConnexionForm } from "@/components/auth/ConnexionForm";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.auth.loginMetaTitle,
    description: dict.auth.loginMetaDescription,
  };
}

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const dict = await getDictionary();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/compte");

  const { redirect: redirectTo } = await searchParams;

  return (
    <Ticket
      eyebrow={dict.auth.loginEyebrow}
      title={dict.auth.loginTitle}
      ticketLabel={dict.auth.ticketLabel}
      footer={
        <span>
          {dict.auth.loginFooterText}{" "}
          <Link
            href="/inscription"
            className="font-semibold text-giga-red underline underline-offset-2"
          >
            {dict.auth.loginFooterLink}
          </Link>
        </span>
      }
    >
      <ConnexionForm redirectTo={redirectTo} dict={dict.auth} />
    </Ticket>
  );
}
