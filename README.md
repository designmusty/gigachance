# GigaChance.ch

Plateforme de jeux & tirages pour **Giga Tacos Morges** (Canton de Vaud).
Next.js (App Router) · Tailwind CSS · Supabase · Vercel.

## État du projet
| Phase | Contenu | Statut |
|-------|---------|--------|
| 1 | Analyse + base de données + 9 migrations | ✅ livré |
| 1 | Squelette Next.js (config, clients Supabase, middleware, types) | ✅ livré |
| 2 | Auth (inscription FADP, connexion, confirmation e-mail, profil, garde admin) | ✅ livré |
| 3 | Tirage + système de chances | ⏳ suivant |
| 4 | Référral, jeux, panneau patron, mail, coupons | à venir |

## Prérequis
- Node.js >= 20
- Supabase CLI (`npm i -g supabase`) et un projet Supabase
- Un compte Resend (mail transactionnel)

## Installation
```bash
npm install
cp .env.example .env.local   # puis renseignez vos clés
```

## Base de données
```bash
supabase link --project-ref <votre-ref>
npm run db:push          # applique supabase/migrations/* dans l'ordre
npm run db:types         # régénère src/lib/types/database.ts
```
Pour créer le premier administrateur, après inscription :
```sql
update public.profiles set is_admin = true where email = 'patron@example.com';
```

## Développement
```bash
npm run dev        # http://localhost:3000
npm run typecheck
```

## Architecture des données (résumé)
- **profiles** — 1:1 avec `auth.users`, consentement FADP, code de parrainage.
- **chances** — registre immuable. Écriture *uniquement* via `award_chance()`
  (le montant vient des règles serveur, jamais du client). Plafonds de
  fréquence imposés par un index unique `(user_id, action_code, dedup_key)`.
- **draws** — tirage pondéré (`perform_draw`) puis validation patron
  (`approve_draw`) qui émet le coupon à usage unique.
- **RLS** activé sur toutes les tables ; helper `is_admin()`.

## Sécurité & droit suisse
- Formulaire d'inscription : case **« J'accepte la politique de
  confidentialité »** obligatoire (FADP) — consentement horodaté en base.
- Tirage/tombola : modèle « participation gratuite ». L'autorisation
  Loto-SF (Canton de Vaud) doit être confirmée par le client avec un avocat
  **avant la mise en production** (voir brief §11).
