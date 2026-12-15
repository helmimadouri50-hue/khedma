-- Khedma : base de données des annonces
-- ----------------------------------------------------------------------
-- 1. offres : les annonces (mêmes champs que l'ancien data/offres.js)
-- 2. admins : la liste des comptes admin (un seul : Helmi)
-- 3. RLS    : qui a le droit de lire / écrire quoi
-- 4. soumettre_offre() : la seule porte d'entrée pour un employeur

create extension if not exists unaccent with schema extensions;

-- ---------- 1. Table des annonces ----------

create sequence if not exists public.offres_num start 13;

create table if not exists public.offres (
  id              text primary key default ('KH-' || lpad(nextval('public.offres_num')::text, 4, '0')),
  slug            text unique not null,
  titre           text not null check (char_length(titre) between 3 and 90),
  categorie       text not null,
  type            text not null check (type in ('journalier','hebdomadaire','mensuel','saisonnier')),
  gouvernorat     text not null,
  ville           text not null,
  lat             double precision check (lat between 30 and 38),
  lng             double precision check (lng between 7 and 12),
  salaire_montant numeric(8,2) not null check (salaire_montant > 0),
  salaire_unite   text not null check (salaire_unite in ('heure','jour','semaine','mois','forfait')),
  duree_valeur    int not null check (duree_valeur > 0),
  duree_unite     text not null check (duree_unite in ('jour','semaine','mois','saison')),
  date_debut      date not null,
  heure_debut     text check (heure_debut ~ '^[0-2][0-9]:[0-5][0-9]$'),
  date_expiration date not null,
  description     text not null check (char_length(description) between 20 and 1500),
  employeur       text not null check (char_length(employeur) between 2 and 80),
  telephone       text not null,
  whatsapp        text,
  avantages       text[] not null default '{}',
  etudiants       boolean not null default false,
  urgent          boolean not null default false,
  -- en_attente : envoyée, pas encore vérifiée (invisible sur le site)
  -- active     : visible            pourvue : visible, marquée "pourvue"
  -- refusee / archivee : invisibles
  statut          text not null default 'en_attente'
                  check (statut in ('en_attente','active','pourvue','refusee','archivee')),
  publie_le       timestamptz,
  cree_le         timestamptz not null default now(),
  modifie_le      timestamptz not null default now()
);

create index if not exists offres_statut_idx on public.offres (statut, date_expiration);

create or replace function public.touch_modifie_le()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.modifie_le := now();
  return new;
end $$;

drop trigger if exists offres_touch on public.offres;
create trigger offres_touch before update on public.offres
for each row execute function public.touch_modifie_le();

-- ---------- 2. Admins ----------

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ajoute_le timestamptz not null default now()
);

-- Vrai si la personne connectée est dans la table admins.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- ---------- 3. Sécurité (RLS) ----------

alter table public.offres enable row level security;
alter table public.admins enable row level security;
-- admins : aucune policy = personne ne la lit ni ne l'écrit depuis le site.

revoke all on public.offres from anon, authenticated;
grant select on public.offres to anon, authenticated;
grant update, delete on public.offres to authenticated;

drop policy if exists "public lit les annonces publiées" on public.offres;
create policy "public lit les annonces publiées" on public.offres
  for select to anon, authenticated
  using (statut in ('active','pourvue') or (select public.is_admin()));

drop policy if exists "admin modifie" on public.offres;
create policy "admin modifie" on public.offres
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admin supprime" on public.offres;
create policy "admin supprime" on public.offres
  for delete to authenticated
  using ((select public.is_admin()));

-- ---------- 4. Envoi d'une annonce par un employeur ----------
-- Personne ne peut faire "insert" directement : le site appelle cette fonction.
-- Elle vérifie les champs et met toujours le statut "en_attente".

create or replace function public.soumettre_offre(p jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_id   text;
  v_slug text;
  v_titre text := btrim(p->>'titre');
  v_ville text := btrim(p->>'ville');
begin
  -- anti-spam simple : 30 annonces en attente maximum au total
  if (select count(*) from public.offres where statut = 'en_attente') >= 30 then
    raise exception 'trop_d_annonces_en_attente';
  end if;

  -- mêmes règles que le formulaire (quelqu'un peut appeler la fonction sans passer par le site)
  if coalesce(p->>'telephone','') !~ '^\+216[2-9][0-9]{7}$'
     or coalesce(p->>'whatsapp', p->>'telephone') !~ '^\+216[2-9][0-9]{7}$' then
    raise exception 'telephone_invalide';
  end if;
  if p->>'categorie' not in ('restauration','hotellerie','commerce','evenements','agriculture',
      'chantier','demenagement','menage','livraison','animation','cours','autres') then
    raise exception 'categorie_invalide';
  end if;
  if p->>'gouvernorat' not in ('tunis','ariana','ben-arous','manouba','nabeul','zaghouan','bizerte',
      'beja','jendouba','le-kef','siliana','sousse','monastir','mahdia','sfax','kairouan','kasserine',
      'sidi-bouzid','gabes','medenine','tataouine','gafsa','tozeur','kebili') then
    raise exception 'gouvernorat_invalide';
  end if;
  if (p->>'date_debut')::date < current_date - 1 or (p->>'date_debut')::date > current_date + 365 then
    raise exception 'date_invalide';
  end if;
  if char_length(coalesce(v_ville,'')) not between 2 and 60 then
    raise exception 'ville_invalide';
  end if;
  if exists (select 1 from jsonb_array_elements_text(coalesce(p->'avantages','[]')) a
             where a not in ('loge','nourri','transport')) then
    raise exception 'avantage_invalide';
  end if;

  v_id := 'KH-' || lpad(nextval('public.offres_num')::text, 4, '0');
  v_slug := left(btrim(regexp_replace(lower(extensions.unaccent(v_titre || ' ' || v_ville)),
            '[^a-z0-9]+', '-', 'g'), '-'), 60) || '-' || lower(v_id);

  insert into public.offres (
    id, slug, titre, categorie, type, gouvernorat, ville, lat, lng,
    salaire_montant, salaire_unite, duree_valeur, duree_unite,
    date_debut, heure_debut, date_expiration, description, employeur,
    telephone, whatsapp, avantages, etudiants, urgent, statut
  ) values (
    v_id, v_slug, v_titre, p->>'categorie', p->>'type', p->>'gouvernorat', v_ville,
    nullif(p->>'lat','')::double precision, nullif(p->>'lng','')::double precision,
    (p->>'salaire_montant')::numeric, p->>'salaire_unite',
    (p->>'duree_valeur')::int, p->>'duree_unite',
    (p->>'date_debut')::date, nullif(p->>'heure_debut',''),
    -- l'annonce expire le jour du début (+ la durée pour une saison)
    greatest((p->>'date_debut')::date, current_date) +
      case p->>'duree_unite' when 'saison' then 60 when 'mois' then 14 else 0 end,
    btrim(p->>'description'), btrim(p->>'employeur'),
    p->>'telephone', nullif(p->>'whatsapp',''),
    coalesce(array(select jsonb_array_elements_text(p->'avantages')), '{}'),
    coalesce((p->>'etudiants')::boolean, false),
    coalesce((p->>'urgent')::boolean, false),
    'en_attente'
  );
  return v_id;
end $$;

revoke all on function public.soumettre_offre(jsonb) from public;
grant execute on function public.soumettre_offre(jsonb) to anon, authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
-- Supabase donne par défaut des droits à anon/authenticated sur tout ce qui est créé : on les retire.
revoke all on public.admins from anon, authenticated;
revoke all on function public.touch_modifie_le() from public, anon, authenticated;
revoke all on sequence public.offres_num from anon, authenticated;
