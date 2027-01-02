-- Europa online: tabellen, rechten en verborgen informatie voor Supabase.
-- VOORSTEL, zie voorstel.md. Bedoeld voor een nieuw, leeg Supabase-project.
--
-- Drie lagen:
--   public   wat een ingelogde speler via de API kan bereiken, met per tabel een regel wie welke rij ziet
--   geheim   de volle spelstand, het zaad en alle zetten; onbereikbaar via de API
--   hulp     kleine functies die de regels gebruiken
-- Spelers schrijven nooit zelf in een speltabel. Alles loopt via de functies hieronder.

begin;

create schema geheim;
create schema hulp;
revoke all on schema geheim, hulp from public;
grant usage on schema hulp to authenticated;

-- ---------------------------------------------------------------- tabellen

create table public.spelers (
  id uuid primary key references auth.users (id) on delete cascade,
  naam text not null check (length(btrim(naam)) between 1 and 40),
  beheerder boolean not null default false,
  aangemaakt timestamptz not null default now()
);

create table public.partijen (
  id uuid primary key default gen_random_uuid(),
  naam text not null check (length(btrim(naam)) between 1 and 80),
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  status text not null default 'open' check (status in ('open', 'bezig', 'klaar', 'gestopt')),
  aantal smallint not null check (aantal between 3 and 5),
  maker uuid references public.spelers (id) on delete set null,
  -- Met welke regelmotor en welke data/ de partij is begonnen.
  motorversie integer,
  inhoud text,
  -- Telt bij elke zet en elke terugname één op; het bord ziet daaraan dat er iets nieuws is.
  stand integer not null default 0,
  aan_zet text,
  aangemaakt timestamptz not null default now(),
  begonnen timestamptz,
  afgelopen timestamptz,
  logboek_verstuurd timestamptz,
  logboek_fout text
);

create table public.stoelen (
  partij uuid not null references public.partijen (id) on delete cascade,
  plaats smallint not null check (plaats between 0 and 4),
  familie text not null check (familie in ('FB-01', 'FB-02', 'FB-03', 'FB-04', 'FB-05')), -- de id's uit data/familieborden.csv
  soort text not null default 'mens' check (soort in ('mens', 'ai')),
  speler uuid references public.spelers (id) on delete set null,
  ai_naam text,
  primary key (partij, plaats),
  unique (partij, familie),
  unique (partij, speler),
  check (soort = 'mens' or speler is null)
);
create index on public.stoelen (speler);

-- Per familie wat zij mag zien (motor.zicht) en wat zij nu kan doen (motor.zetten).
create table public.zichten (
  partij uuid not null references public.partijen (id) on delete cascade,
  familie text not null,
  stand integer not null,
  zicht jsonb not null,
  zetten jsonb not null default '[]',
  kan_terug boolean not null default false,
  primary key (partij, familie)
);

-- Het logboek in het spel; dezelfde vorm als Gebeurtenis in de motor.
create table public.gebeurtenissen (
  partij uuid not null references public.partijen (id) on delete cascade,
  nr integer not null,
  zet_nr integer not null,
  soort text not null,
  tekst text not null,
  familie text,
  alleen_voor text,
  moment timestamptz not null default now(),
  primary key (partij, nr)
);

-- Oordelen over onderdelen van het spel (afgestemd met het ratingsysteem).
create table public.waarderingen (
  id uuid primary key default gen_random_uuid(),
  onderdeel_id text not null,
  onderdeel_soort text not null,
  onderdeel_versie text,
  beoordelaar_id uuid references public.spelers (id) on delete cascade,
  beoordelaar_ai text,
  moment text not null check (moment in ('papier', 'gespeeld')),
  partij_id uuid references public.partijen (id) on delete cascade,
  -- Over welke zet het gaat: het volgnummer in het logboek, zonder teruggenomen zetten. Mag leeg.
  logboek_volgnummer integer check (logboek_volgnummer > 0),
  cijfer smallint check (cijfer between 1 and 5), -- leeg als iemand alleen een trefwoord of opmerking gaf
  kracht text check (kracht in ('zwak', 'goed', 'sterk')),
  labels text[] not null default '{}',
  opmerking text,
  aangemaakt timestamptz not null default now(),
  gewijzigd timestamptz not null default now(),
  check ((beoordelaar_id is null) <> (beoordelaar_ai is null)),
  check ((moment = 'papier') = (partij_id is null)),
  unique nulls not distinct (onderdeel_id, beoordelaar_id, beoordelaar_ai, moment, partij_id)
);

create table geheim.standen (
  partij uuid primary key references public.partijen (id) on delete cascade,
  opties jsonb not null,          -- zaad en families
  staat jsonb not null,           -- de volle staat van de motor
  terug jsonb not null default '[]' -- standen waar de speler in deze beurt naar terug kan
);

create table geheim.zetten (
  partij uuid not null references public.partijen (id) on delete cascade,
  nr integer not null,
  familie text not null,
  zet jsonb not null,
  teruggenomen boolean not null default false,
  moment timestamptz not null default now(),
  primary key (partij, nr)
);

-- ---------------------------------------------------------------- wie ziet wat

create function hulp.is_beheerder() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.spelers where id = (select auth.uid()) and beheerder)
$$;

create function hulp.mijn_familie(p uuid) returns text
language sql stable security definer set search_path = '' as $$
  select familie from public.stoelen where partij = p and speler = (select auth.uid())
$$;

create function hulp.is_klaar(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.partijen where id = p and status = 'klaar')
$$;

create function hulp.samen_aan_tafel(ander uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.stoelen ik join public.stoelen zij using (partij)
    where ik.speler = (select auth.uid()) and zij.speler = ander
  )
$$;

alter table public.spelers enable row level security;
alter table public.partijen enable row level security;
alter table public.stoelen enable row level security;
alter table public.zichten enable row level security;
alter table public.gebeurtenissen enable row level security;
alter table public.waarderingen enable row level security;
alter table geheim.standen enable row level security;
alter table geheim.zetten enable row level security;

create policy "jezelf en wie met je speelt" on public.spelers for select to authenticated
  using (id = (select auth.uid()) or hulp.samen_aan_tafel(id) or hulp.is_beheerder());
create policy "je eigen naam" on public.spelers for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "je eigen partijen" on public.partijen for select to authenticated
  using (hulp.mijn_familie(id) is not null or hulp.is_beheerder());
create policy "wie er meespeelt" on public.stoelen for select to authenticated
  using (hulp.mijn_familie(partij) is not null or hulp.is_beheerder());

-- Bewust zonder uitzondering voor de beheerder: die speelt zelf mee.
create policy "alleen je eigen zicht" on public.zichten for select to authenticated
  using (familie = hulp.mijn_familie(partij));
create policy "openbaar, van jezelf, of de partij is klaar" on public.gebeurtenissen for select to authenticated
  using (hulp.mijn_familie(partij) is not null
    and (alleen_voor is null or alleen_voor = hulp.mijn_familie(partij) or hulp.is_klaar(partij)));

create policy "eigen oordeel, en dat van de tafel na de partij" on public.waarderingen for select to authenticated
  using (beoordelaar_id = (select auth.uid())
    or (partij_id is null and hulp.is_beheerder())
    or (hulp.is_klaar(partij_id) and hulp.mijn_familie(partij_id) is not null));
create policy "eigen oordeel geven" on public.waarderingen for insert to authenticated
  with check (beoordelaar_id = (select auth.uid())
    and (partij_id is null or hulp.mijn_familie(partij_id) is not null));
create policy "eigen oordeel wijzigen" on public.waarderingen for update to authenticated
  using (beoordelaar_id = (select auth.uid()))
  with check (beoordelaar_id = (select auth.uid())
    and (partij_id is null or hulp.mijn_familie(partij_id) is not null));
create policy "eigen oordeel weghalen" on public.waarderingen for delete to authenticated
  using (beoordelaar_id = (select auth.uid()));

-- Een seintje aan het bord dat er iets nieuws is. Er staat nooit spelinhoud in; het bord haalt zelf zijn eigen zicht op.
create policy "seintjes van je eigen partij" on realtime.messages for select to authenticated
  using (extension = 'broadcast' and exists (
    select 1 from public.stoelen s
    where s.speler = (select auth.uid()) and 'partij:' || s.partij = (select realtime.topic())));

create function hulp.sein_partij() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('stand', new.stand, 'status', new.status), 'stand', 'partij:' || new.id, true);
  return null;
end $$;
create trigger sein after update on public.partijen for each row execute function hulp.sein_partij();

create function hulp.sein_stoel() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}'::jsonb, 'stoelen', 'partij:' || coalesce(new.partij, old.partij), true);
  return null;
end $$;
create trigger sein after insert or update or delete on public.stoelen for each row execute function hulp.sein_stoel();

-- Een nieuw account krijgt vanzelf een speler. De naam is vrij te kiezen, dus daar hangt nooit een recht aan.
create function hulp.nieuwe_speler() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.spelers (id, naam)
  values (new.id, left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'naam'), ''), 'Speler'), 40));
  return new;
end $$;
create trigger nieuwe_speler after insert on auth.users for each row execute function hulp.nieuwe_speler();

-- Zelf inschrijven kan alleen met de code van een partij waar nog plaats is (keuze Martijn, 2-1-2027).
-- Supabase roept dit aan voor het een account maakt: in het dashboard onder Authentication, Hooks, "Before User Created".
create function hulp.alleen_met_uitnodiging(event jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if exists (
    select 1 from public.partijen p
    where p.code = upper(btrim(event -> 'user' -> 'user_metadata' ->> 'uitnodiging')) and p.status = 'open'
      and (select count(*) from public.stoelen s where s.partij = p.id) < p.aantal
  ) then return '{}'; end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403,
    'message', 'Deze uitnodiging klopt niet, of de partij is vol of al begonnen'));
end $$;

-- ---------------------------------------------------------------- wat een speler zelf kan (tot de partij begint)

create function public.maak_partij(p_naam text, p_aantal integer, p_familie text) returns public.partijen
language plpgsql security definer set search_path = '' as $$
declare p public.partijen;
begin
  if auth.uid() is null then raise exception 'Log eerst in'; end if;
  insert into public.partijen (naam, aantal, maker) values (p_naam, p_aantal, auth.uid()) returning * into p;
  insert into public.stoelen (partij, plaats, familie, speler) values (p.id, 0, p_familie, auth.uid());
  return p;
end $$;

create function public.bekijk_code(p_code text) returns table (partij uuid, naam text, aantal smallint, bezet text[])
language sql stable security definer set search_path = '' as $$
  select p.id, p.naam, p.aantal, array(select s.familie from public.stoelen s where s.partij = p.id order by s.plaats)
  from public.partijen p
  where p.code = upper(btrim(p_code)) and p.status = 'open' and (select auth.uid()) is not null
$$;

create function public.neem_plaats(p_code text, p_familie text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare p public.partijen; vrij smallint;
begin
  if auth.uid() is null then raise exception 'Log eerst in'; end if;
  select * into p from public.partijen where code = upper(btrim(p_code)) and status = 'open' for update;
  if not found then raise exception 'Deze code klopt niet, of de partij is al begonnen'; end if;
  select min(n) into vrij from generate_series(0, p.aantal - 1) n
    where not exists (select 1 from public.stoelen s where s.partij = p.id and s.plaats = n);
  if vrij is null then raise exception 'Deze partij is vol'; end if;
  insert into public.stoelen (partij, plaats, familie, speler) values (p.id, vrij, p_familie, auth.uid());
  return p.id;
exception when unique_violation then
  raise exception 'Je zit al in deze partij, of die familie is al gekozen';
end $$;

create function public.verlaat_partij(p_partij uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.partijen where id = p_partij and status = 'open' for update;
  if not found then raise exception 'De partij is al begonnen'; end if;
  if exists (select 1 from public.partijen where id = p_partij and maker = auth.uid()) then
    raise exception 'Jij hebt deze partij gemaakt: stop de partij als je niet meedoet';
  end if;
  delete from public.stoelen where partij = p_partij and speler = auth.uid();
end $$;

create function public.stop_partij(p_partij uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.partijen set status = 'gestopt', afgelopen = now(), aan_zet = null
  where id = p_partij and status in ('open', 'bezig') and (maker = auth.uid() or hulp.is_beheerder());
  if not found then raise exception 'Alleen wie de partij maakte, kan haar stoppen'; end if;
end $$;

-- ---------------------------------------------------------------- wat alleen de spelserver kan

-- Schrijft zichten en gebeurtenissen weg en hoogt de stand op. `p_zichten`: { "FB-01": { zicht, zetten, kan_terug }, ... }
create function hulp.bewaar(p_partij uuid, p_zet_nr integer, p_staat jsonb, p_terug jsonb, p_zichten jsonb,
  p_gebeurtenissen jsonb, p_aan_zet text, p_klaar boolean) returns integer
language plpgsql security definer set search_path = '' as $$
declare nieuw integer; begin_nr integer;
begin
  if (select array_agg(k order by k) from jsonb_object_keys(p_zichten) k)
     is distinct from (select array_agg(familie order by familie) from public.stoelen where partij = p_partij) then
    raise exception 'Er moet precies één zicht per familie zijn';
  end if;
  update geheim.standen set staat = p_staat, terug = p_terug where partij = p_partij;
  update public.partijen set stand = stand + 1, aan_zet = p_aan_zet,
    status = case when p_klaar then 'klaar' else status end,
    afgelopen = case when p_klaar then now() else afgelopen end
  where id = p_partij returning stand into nieuw;
  insert into public.zichten (partij, familie, stand, zicht, zetten, kan_terug)
  select p_partij, key, nieuw, value -> 'zicht', coalesce(value -> 'zetten', '[]'), coalesce((value ->> 'kan_terug')::boolean, false)
  from jsonb_each(p_zichten)
  on conflict (partij, familie) do update
    set stand = excluded.stand, zicht = excluded.zicht, zetten = excluded.zetten, kan_terug = excluded.kan_terug;
  select coalesce(max(nr), 0) into begin_nr from public.gebeurtenissen where partij = p_partij;
  insert into public.gebeurtenissen (partij, nr, zet_nr, soort, tekst, familie, alleen_voor)
  select p_partij, begin_nr + volg, p_zet_nr, g ->> 'soort', g ->> 'tekst', g ->> 'speler', g ->> 'alleenVoor'
  from jsonb_array_elements(p_gebeurtenissen) with ordinality as e (g, volg);
  return nieuw;
end $$;

create function public.server_begin(p_partij uuid, p_door uuid, p_motorversie integer, p_inhoud text, p_opties jsonb,
  p_staat jsonb, p_zichten jsonb, p_gebeurtenissen jsonb, p_aan_zet text) returns integer
language plpgsql security definer set search_path = '' as $$
declare p public.partijen; tafel jsonb;
begin
  select * into p from public.partijen where id = p_partij for update;
  if not found or p.status <> 'open' then raise exception 'Deze partij kan niet beginnen'; end if;
  if p.maker is distinct from p_door then raise exception 'Alleen wie de partij maakte, kan haar beginnen'; end if;
  select jsonb_agg(familie order by plaats) into tafel from public.stoelen where partij = p_partij;
  if jsonb_array_length(coalesce(tafel, '[]')) <> p.aantal then raise exception 'Nog niet alle plaatsen zijn bezet'; end if;
  if p_opties -> 'families' is distinct from tafel then raise exception 'De families kloppen niet met de tafel'; end if;
  insert into geheim.standen (partij, opties, staat) values (p_partij, p_opties, p_staat);
  update public.partijen set status = 'bezig', begonnen = now(), motorversie = p_motorversie, inhoud = p_inhoud where id = p_partij;
  return hulp.bewaar(p_partij, 0, p_staat, '[]', p_zichten, p_gebeurtenissen, p_aan_zet, false);
end $$;

-- De volle stand, met de familie van wie de vraag stelt. Een AI-stoel heeft geen speler; daar geeft de server zelf de familie op.
create function public.server_lees(p_partij uuid, p_door uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', p.status, 'stand', p.stand, 'motorversie', p.motorversie, 'inhoud', p.inhoud,
    'opties', s.opties, 'staat', s.staat, 'terug', s.terug, 'maker', p.maker,
    'tafel', (select jsonb_agg(jsonb_build_object('familie', t.familie, 'soort', t.soort) order by t.plaats) from public.stoelen t where t.partij = p.id),
    'familie', (select t.familie from public.stoelen t where t.partij = p.id and t.speler = p_door))
  from public.partijen p left join geheim.standen s on s.partij = p.id
  where p.id = p_partij
$$;

-- Controleert dat er intussen niets veranderde en dat deze speler (of AI) echt op deze stoel zit.
create function hulp.pak_stand(p_partij uuid, p_stand integer, p_door uuid, p_familie text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.partijen;
begin
  select * into p from public.partijen where id = p_partij for update;
  if not found or p.status <> 'bezig' then raise exception 'Deze partij loopt niet'; end if;
  if p.stand <> p_stand then raise exception 'De stand is intussen veranderd' using errcode = 'serialization_failure'; end if;
  perform 1 from public.stoelen where partij = p_partij and familie = p_familie
    and ((soort = 'mens' and speler = p_door) or (soort = 'ai' and p_door is null));
  if not found then raise exception 'Dit is niet jouw familie'; end if;
end $$;

create function public.server_zet(p_partij uuid, p_stand integer, p_door uuid, p_zet jsonb, p_staat jsonb, p_terug jsonb,
  p_zichten jsonb, p_gebeurtenissen jsonb, p_aan_zet text, p_klaar boolean) returns integer
language plpgsql security definer set search_path = '' as $$
declare zet_nr integer;
begin
  perform hulp.pak_stand(p_partij, p_stand, p_door, p_zet ->> 'speler');
  select coalesce(max(nr), 0) + 1 into zet_nr from geheim.zetten where partij = p_partij;
  insert into geheim.zetten (partij, nr, familie, zet) values (p_partij, zet_nr, p_zet ->> 'speler', p_zet);
  return hulp.bewaar(p_partij, zet_nr, p_staat, p_terug, p_zichten, p_gebeurtenissen, p_aan_zet, p_klaar);
end $$;

-- De laatste zet terugnemen. De zet blijft bewaard met een vlag; zijn regels verdwijnen uit het logboek van het spel.
create function public.server_terug(p_partij uuid, p_stand integer, p_door uuid, p_familie text, p_staat jsonb, p_terug jsonb,
  p_zichten jsonb, p_aan_zet text) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_nr integer; van text;
begin
  perform hulp.pak_stand(p_partij, p_stand, p_door, p_familie);
  if not exists (select 1 from geheim.standen where partij = p_partij and jsonb_array_length(terug) > 0) then
    raise exception 'Er is niets dat je ongedaan kunt maken';
  end if;
  select nr, familie into v_nr, van from geheim.zetten where partij = p_partij and not teruggenomen order by nr desc limit 1;
  if van is distinct from p_familie then raise exception 'Alleen je eigen zet kan terug'; end if;
  update geheim.zetten set teruggenomen = true where partij = p_partij and nr = v_nr;
  delete from public.gebeurtenissen g where g.partij = p_partij and g.zet_nr = v_nr;
  return hulp.bewaar(p_partij, v_nr, p_staat, p_terug, p_zichten, '[]', p_aan_zet, false);
end $$;

-- De partij als OpgeslagenPartij, voor het logboek in Airtable. Pas na afloop: er staan geheime biedingen in.
create function public.server_opslag(p_partij uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('versie', p.motorversie, 'inhoud', p.inhoud, 'opties', s.opties,
    'zetten', coalesce((select jsonb_agg(z.zet order by z.nr) from geheim.zetten z where z.partij = p.id and not z.teruggenomen), '[]'),
    'momenten', coalesce((select jsonb_agg(z.moment order by z.nr) from geheim.zetten z where z.partij = p.id and not z.teruggenomen), '[]'))
  from public.partijen p join geheim.standen s on s.partij = p.id
  where p.id = p_partij and p.status in ('klaar', 'gestopt')
$$;

create function public.server_logboek(p_partij uuid, p_fout text) returns void
language sql security definer set search_path = '' as $$
  update public.partijen set logboek_verstuurd = case when p_fout is null then now() end, logboek_fout = p_fout where id = p_partij
$$;

-- ---------------------------------------------------------------- rechten
-- Eerst alles dicht, daarna per onderdeel open. Zo maakt het niet uit wat Supabase standaard meegeeft.

revoke all on all tables in schema public from public, anon, authenticated, service_role;
revoke all on all tables in schema geheim from public, anon, authenticated, service_role;
revoke all on all functions in schema public, hulp from public, anon, authenticated, service_role;

grant select on public.spelers, public.partijen, public.stoelen, public.zichten, public.gebeurtenissen to authenticated;
grant update (naam) on public.spelers to authenticated;
grant select, delete on public.waarderingen to authenticated;
grant insert (onderdeel_id, onderdeel_soort, onderdeel_versie, beoordelaar_id, moment, partij_id, logboek_volgnummer, cijfer, kracht, labels, opmerking),
  update (onderdeel_versie, logboek_volgnummer, cijfer, kracht, labels, opmerking, gewijzigd) on public.waarderingen to authenticated;
grant select, insert, update, delete on public.waarderingen to service_role;

grant execute on function hulp.is_beheerder(), hulp.mijn_familie(uuid), hulp.is_klaar(uuid), hulp.samen_aan_tafel(uuid) to authenticated;
grant execute on function public.maak_partij(text, integer, text), public.bekijk_code(text), public.neem_plaats(text, text),
  public.verlaat_partij(uuid), public.stop_partij(uuid) to authenticated;
grant execute on function public.server_begin(uuid, uuid, integer, text, jsonb, jsonb, jsonb, jsonb, text),
  public.server_lees(uuid, uuid),
  public.server_zet(uuid, integer, uuid, jsonb, jsonb, jsonb, jsonb, jsonb, text, boolean),
  public.server_terug(uuid, integer, uuid, text, jsonb, jsonb, jsonb, text),
  public.server_opslag(uuid), public.server_logboek(uuid, text) to service_role;

grant usage on schema hulp to supabase_auth_admin;
grant execute on function hulp.alleen_met_uitnodiging(jsonb) to supabase_auth_admin;

commit;
