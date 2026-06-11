import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/brand/Logo";

const NAV = [
  { href: "/admin/kazananlar", label: "Gagnants", icon: "🏆" },
  { href: "/admin/campagnes", label: "Campagnes", icon: "🎯" },
  { href: "/admin/statistiques", label: "Statistiques", icon: "📊" },
  { href: "/admin/parametres", label: "Paramètres", icon: "⚙️" },
] as const;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, display_name, email")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/");

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="flex w-56 flex-col border-r border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-4">
          <Logo size="sm" />
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-giga-red">
            Panneau Admin
          </p>
        </div>

        <nav className="flex-1 px-3 py-4">
          {NAV.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className="mb-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-giga-ink transition hover:bg-giga-cream hover:text-giga-red"
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-gray-200 px-4 py-3">
          <p className="text-xs text-gray-500 truncate">
            {profile.display_name ?? profile.email}
          </p>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="mt-1 text-xs text-giga-red hover:underline"
            >
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
