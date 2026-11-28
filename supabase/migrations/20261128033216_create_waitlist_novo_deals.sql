create table public.waitlist_novo_deals (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  zip_code text,
  intereses text[] not null default '{}',
  idioma text not null default 'es',
  fuente text,
  utm_medium text,
  utm_campaign text,
  consentimiento boolean not null,
  created_at timestamptz not null default now(),
  constraint waitlist_email_formato check (
    char_length(email) <= 254
    and email ~* '^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$'
  ),
  constraint waitlist_zip_formato check (zip_code is null or zip_code ~ '^[0-9]{5}$'),
  constraint waitlist_intereses_validos check (
    intereses <@ array['segunda_mano','liquidaciones','comercios_locales','eventos','electronica','comida']::text[]
    and cardinality(intereses) <= 6
  ),
  constraint waitlist_idioma_valido check (idioma in ('es','en')),
  constraint waitlist_fuente_largo check (
    (fuente is null or char_length(fuente) <= 100)
    and (utm_medium is null or char_length(utm_medium) <= 100)
    and (utm_campaign is null or char_length(utm_campaign) <= 100)
  ),
  constraint waitlist_consentimiento_true check (consentimiento is true)
);

comment on table public.waitlist_novo_deals is 'Lista de espera de NOVO DEALS. Solo INSERT público (anon); lectura solo desde el dashboard o con service role.';

create unique index waitlist_novo_deals_email_unico on public.waitlist_novo_deals (lower(email));

alter table public.waitlist_novo_deals enable row level security;

-- Sin permisos por defecto; anon solo puede insertar estas columnas.
revoke all on table public.waitlist_novo_deals from anon, authenticated, public;
grant insert (email, zip_code, intereses, idioma, fuente, utm_medium, utm_campaign, consentimiento)
  on public.waitlist_novo_deals to anon;

create policy waitlist_anon_insert
  on public.waitlist_novo_deals
  for insert
  to anon
  with check (consentimiento is true);
