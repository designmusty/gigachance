import { createAdminClient } from "@/lib/supabase/admin";
import { AppSettingsForm } from "@/components/admin/AppSettingsForm";
import { MailTemplateEditor } from "@/components/admin/MailTemplateEditor";
import { RewardEditor } from "@/components/admin/RewardEditor";
import { UserManager } from "@/components/admin/UserManager";

export const dynamic = "force-dynamic";

export default async function ParametresPage() {
  const admin = createAdminClient();

  const [
    { data: settings },
    { data: templates },
    { data: rewards },
    { data: users },
  ] = await Promise.all([
    admin.from("app_settings").select("*").order("key"),
    admin.from("mail_templates").select("*").order("key"),
    admin.from("rewards").select("*").order("sort_order"),
    admin
      .from("profiles")
      .select("id, email, display_name, is_blocked, is_admin, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-giga-ink">Paramètres généraux</h1>
        <p className="mt-1 text-sm text-gray-500">
          Réglages de l'application, modèles d'e-mail, récompenses et gestion des utilisateurs.
        </p>
      </div>

      {/* Réglages application */}
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Réglages de l'application
        </h2>
        <AppSettingsForm settings={settings ?? []} />
      </section>

      {/* Récompenses */}
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Catalogue des récompenses
        </h2>
        <RewardEditor rewards={rewards ?? []} />
      </section>

      {/* Modèles e-mail */}
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Modèles d'e-mail
        </h2>
        <MailTemplateEditor templates={templates ?? []} />
      </section>

      {/* Gestion utilisateurs */}
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Gestion des utilisateurs
        </h2>
        <UserManager users={users ?? []} />
      </section>
    </div>
  );
}
