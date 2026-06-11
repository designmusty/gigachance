-- =====================================================================
-- 0009_seed.sql
-- Reference data: chance rules, the 24 games, the Vaud/Swiss calendar,
-- default settings and the French mail templates.
-- Idempotent (safe to re-run): all inserts use ON CONFLICT.
-- =====================================================================

-- --- Chance rules (brief section 5) ---------------------------------
insert into public.chance_actions (code, label_fr, amount, frequency, sort_order) values
  ('email_signup',    'Inscription par e-mail',                1, 'once',      1),
  ('instagram_follow','Suivre @gigatacos_morges',              1, 'once',      2),
  ('referral',        'Inviter un(e) ami(e)',                  1, 'per_event', 3),
  ('daily_visit',     'Visite quotidienne du site',            1, 'daily',     4),
  ('birthday_week',   'Semaine d''anniversaire',               3, 'yearly',    5),
  ('review',          'Laisser un avis',                       2, 'once',      6),
  ('survey',          'Répondre à un sondage',                 2, 'per_event', 7),
  ('social_share',    'Partage sur les réseaux sociaux',       1, 'weekly',    8),
  ('happy_hour',      'Happy Hour (mardi 14h–16h)',            2, 'weekly',    9),
  ('play_weekly_game','Jouer au jeu de la semaine',            1, 'weekly',   10),
  ('high_score',      'Top 3 du classement de la semaine',     2, 'weekly',   11)
on conflict (code) do update set
  label_fr = excluded.label_fr, amount = excluded.amount,
  frequency = excluded.frequency, sort_order = excluded.sort_order;

-- --- The 24 games (brief section 7) ---------------------------------
insert into public.games (id, slug, name_fr, description_fr, difficulty_note_fr) values
  ( 1,'attrape-tacos',     'Attrape-Tacos',        'Attrape les tacos qui tombent.',              'La vitesse augmente progressivement.'),
  ( 2,'memoire-ingredients','Mémoire Ingrédients', 'Associe les cartes du menu.',                 '16 cartes, temps limité.'),
  ( 3,'devine-commande',   'Devine la Commande',   'Quel plat est le plus vendu ?',               '3 essais.'),
  ( 4,'test-vitesse',      'Test de Vitesse',      'Choisis le bon ingrédient.',                  'Le temps diminue à chaque tour.'),
  ( 5,'constructeur-tacos','Constructeur de Tacos','Ajoute les ingrédients dans le bon ordre.',   'Mauvais ordre = on recommence.'),
  ( 6,'devine-prix',       'Devine le Prix',       'Trouve le prix du menu.',                      'Tolérance ±0.50 CHF.'),
  ( 7,'tourne-la-roue',    'Tourne la Roue',       'Fais tourner la roue de la chance.',          'Secteurs piège présents.'),
  ( 8,'giga-quiz',         'Giga Quiz',            'Questions sur Giga Tacos.',                    '10 questions, 2 jokers.'),
  ( 9,'trouve-le-mot',     'Trouve le Mot',        'Retrouve les mots du menu.',                   'Mots cachés.'),
  (10,'course-au-score',   'Course au Score',      'Course infinie.',                             'Les obstacles s''intensifient.'),
  (11,'associe-couleurs',  'Associe les Couleurs', 'Associe les couleurs des sauces.',            'Couleurs très proches.'),
  (12,'ingredient-cache',  'Ingrédient Caché',     'Trouve l''ingrédient dans le noir.',          'Champ de vision réduit.'),
  (13,'puzzle-tacos',      'Puzzle Tacos',         'Assemble les pièces.',                         'Nombre de pièces croissant.'),
  (14,'bonne-recette',     'La Bonne Recette',     'Laquelle est la fausse recette ?',            'Options très proches.'),
  (15,'choisis-la-sauce',  'Choisis la Sauce',     'Associe la sauce à l''aveugle.',              'Aucune description fournie.'),
  (16,'commande-en-chaine','Commande en Chaîne',   'Mémorise la commande dans l''ordre.',         'Suite de 7 produits.'),
  (17,'trouve-difference', 'Trouve la Différence', 'Deux images : repère les écarts.',            '5 différences bien cachées.'),
  (18,'devine-le-nombre',  'Devine le Nombre',     'Combien de calories ?',                        'Tolérance ±50 kcal.'),
  (19,'soupe-de-lettres',  'Soupe de Lettres',     'Retrouve le nom du menu.',                     'Lettres mélangées.'),
  (20,'geometrie-tacos',   'Géométrie Tacos',      'Choisis la bonne forme.',                      'Options trompeuses.'),
  (21,'sois-le-client',    'Sois le Client',       'Prends la commande correctement.',            'Le profil du client change.'),
  (22,'super-memoire',     'Super Mémoire',        'Mémorise le menu en 20 secondes.',            'Une seule visualisation.'),
  (23,'qui-a-gagne',       'Qui a Gagné ?',        'Devine le résultat passé.',                    'Interprétation des stats requise.'),
  (24,'giga-labyrinthe',   'Giga Labyrinthe',      'Amène le taco jusqu''au but.',                'Labyrinthe de plus en plus complexe.')
on conflict (id) do update set
  slug = excluded.slug, name_fr = excluded.name_fr,
  description_fr = excluded.description_fr, difficulty_note_fr = excluded.difficulty_note_fr;

-- --- Vaud / Swiss calendar (brief Mod.2) ----------------------------
-- Movable feasts (Pâques, Ascension) carry a note for manual scheduling.
insert into public.special_days
  (label_fr, occasion_fr, suggestion_fr, month, day, is_movable, movable_note, sort_order) values
  ('Nouvel An',             'Nouvel An',            'Premier grand tirage de l''année.',     1,  1, false, null, 1),
  ('Carnaval de Morges',    'Carnaval',             'Campagne sur le thème des masques.',    2, 15, true,  'Date variable (février).', 2),
  ('Pâques',                'Pâques',               'Surprise de Pâques.',                  null,null,true,  'Fête mobile (mars/avril).', 3),
  ('Fête du Travail',       '1er Mai',              'Offre spéciale travailleurs.',          5,  1, false, null, 4),
  ('Ascension',             'Ascension',            'Campagne week-end prolongé.',          null,null,true,  'Fête mobile (mai).', 5),
  ('Fête de la Musique',    'Fête de la Musique',   'Jeu sur le thème de la musique.',       6, 21, false, null, 6),
  ('Fête Nationale Suisse', '1er Août',             'La plus grande campagne de l''année.',  8,  1, false, null, 7),
  ('Vendanges de Morges',   'Vendanges',            'Thème festival des vendanges.',         9, 14, true,  'Date variable (septembre).', 8),
  ('Halloween',             'Halloween',            'Jeu sur le thème de l''horreur.',      10, 31, false, null, 9),
  ('Saint-Martin',          'Saint-Martin',         'Fête traditionnelle vaudoise.',        11, 11, false, null,10),
  ('Saint-Nicolas',         'Saint-Nicolas',        'Campagne pour les enfants.',           12,  6, false, null,11),
  ('Noël',                  'Noël',                 'Le plus grand prix de l''année.',      12, 24, false, null,12)
on conflict do nothing;

-- --- Default settings ----------------------------------------------
insert into public.app_settings (key, value) values
  ('happy_hour',     '{"day":"tuesday","start":"14:00","end":"16:00"}'::jsonb),
  ('coupon_default', '{"days":7}'::jsonb),
  ('site_open',      'true'::jsonb),
  ('instagram',      '{"handle":"gigatacos_morges","url":"https://instagram.com/gigatacos_morges"}'::jsonb)
on conflict (key) do nothing;

-- --- Mail templates (French, patron-editable) -----------------------
insert into public.mail_templates (key, subject_fr, body_fr) values
  ('winner_congrats',
   '🎉 Félicitations, vous avez gagné !',
   E'Bonjour {{display_name}},\n\nFélicitations ! Vous avez gagné : {{reward}}.\n\nVotre code à présenter en restaurant : {{coupon_code}}\nValable jusqu''au {{expires_at}}.\n\nÀ très vite chez Giga Tacos Morges !'),
  ('delivery_reminder',
   '⏰ Votre prix vous attend',
   E'Bonjour {{display_name}},\n\nVotre prix « {{reward}} » n''a pas encore été récupéré.\nCode : {{coupon_code}} — valable jusqu''au {{expires_at}}.\n\nPassez nous voir !'),
  ('new_game',
   '🎮 Nouveau jeu cette semaine sur GigaChance',
   E'Bonjour {{display_name}},\n\nLe jeu de la semaine est en ligne : {{game_name}}.\nJouez sur gigachance.ch et tentez de gagner un menu offert !'),
  ('new_campaign',
   '✨ Nouvelle campagne GigaChance',
   E'Bonjour {{display_name}},\n\nUne nouvelle campagne vient de démarrer : {{campaign_name}}.\n{{campaign_description}}\n\nRendez-vous sur gigachance.ch !'),
  ('special_day_upcoming',
   '🗓️ Bientôt : {{occasion}}',
   E'Bonjour {{display_name}},\n\n{{occasion}} approche ! Une surprise vous attend sur gigachance.ch.')
on conflict (key) do nothing;

-- --- Default reward catalogue (brief section 6) ---------------------
insert into public.rewards (period, title_fr, description_fr, sort_order) values
  ('weekly',  'Un menu offert',             'Tirage hebdomadaire.',                    1),
  ('monthly', 'Menu spécial pour 2',        'Tirage mensuel.',                         2),
  ('special', 'Produit / menu spécial',     'Défini par le restaurant.',               3),
  ('big',     'Grand prix des fêtes',       'Noël & 1er Août — défini par le patron.', 4)
on conflict do nothing;
