-- Speelt na wat spelers, een buitenstaander en de server wel en niet mogen. Stopt bij de eerste fout.
\set ON_ERROR_STOP on
\set QUIET on
\pset tuples_only on

create schema proef;
grant usage on schema proef to public;
-- Wordt deze speler: alles hierna gebeurt met zijn rechten.
create function proef.als(wie text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', case wie when 'niemand' then '' else (select id::text from auth.users where email = wie) end, false);
end $$;
alter function proef.als(text) security definer;
create function proef.klopt(wat text, uitkomst boolean) returns void language plpgsql as $$
begin
  if uitkomst is not true then raise exception 'FOUT: %', wat; end if;
  raise notice 'ok  %', wat;
end $$;
-- Deze opdracht moet mislukken, en om de verwachte reden.
create function proef.weigert(wat text, opdracht text, reden text) returns void language plpgsql as $$
begin
  begin
    execute opdracht;
  exception when others then
    if sqlerrm !~* reden then raise exception 'FOUT: % geweigerd om een andere reden: %', wat, sqlerrm; end if;
    raise notice 'ok  % (geweigerd)', wat;
    return;
  end;
  raise exception 'FOUT: % had geweigerd moeten worden', wat;
end $$;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'anna', '{"naam":"Anna","beheerder":true}'),
  ('00000000-0000-0000-0000-00000000000b', 'bram', '{"naam":"Bram"}'),
  ('00000000-0000-0000-0000-00000000000c', 'cleo', '{}'),
  ('00000000-0000-0000-0000-00000000000d', 'dirk', '{"naam":"Dirk"}');
select proef.klopt('een account krijgt vanzelf een speler', (select count(*) = 4 from public.spelers));
select proef.klopt('beheerder word je niet via je eigen gegevens', (select not bool_or(beheerder) from public.spelers));

-- Niet ingelogd
set role anon;
select proef.als('niemand');
select proef.weigert('niet ingelogd: partijen lezen', 'select * from public.partijen', 'permission denied');
select proef.weigert('niet ingelogd: partij maken', $$select public.maak_partij('x', 3, 'FB-01')$$, 'permission denied');
reset role;

-- De tafel vullen
set role authenticated;
select proef.als('anna');
select (public.maak_partij('Eerste test', 3, 'FB-01')).id as partij \gset
select code from public.partijen where id = :'partij' \gset
select proef.weigert('wie de partij maakte, kan er niet uit stappen', format($$select public.verlaat_partij(%L)$$, :'partij'), 'stop de partij');
select proef.weigert('een speler die uitnodigingen probeert', $$select hulp.alleen_met_uitnodiging('{}')$$, 'permission denied');
reset role;
set role supabase_auth_admin;
select proef.klopt('inschrijven met de code van een open partij', (select hulp.alleen_met_uitnodiging(jsonb_build_object('user', jsonb_build_object('user_metadata', jsonb_build_object('uitnodiging', ' ' || lower(:'code'))))) = '{}'));
select proef.klopt('inschrijven met een verkeerde code', (select hulp.alleen_met_uitnodiging('{"user":{"user_metadata":{"uitnodiging":"NEE"}}}') -> 'error' ->> 'http_code' = '403'));
select proef.klopt('inschrijven zonder code', (select hulp.alleen_met_uitnodiging('{"user":{}}') ? 'error'));
reset role;
set role authenticated;
select proef.als('bram');
select proef.klopt('een vreemde ziet de partij niet', (select count(*) = 0 from public.partijen));
select proef.klopt('met de code zie je welke familie bezet is', (select bezet = '{FB-01}' from public.bekijk_code(:'code')));
select proef.weigert('een familie die niet bestaat', format($$select public.neem_plaats(%L, 'FB-99')$$, :'code'), 'familie_check');
select proef.weigert('een familie die al gekozen is', format($$select public.neem_plaats(%L, 'FB-01')$$, :'code'), 'al gekozen');
select public.neem_plaats(lower(:'code'), 'FB-02');
select proef.weigert('twee stoelen voor één speler', format($$select public.neem_plaats(%L, 'FB-03')$$, :'code'), 'al in deze partij');
select proef.weigert('een verkeerde code', $$select public.neem_plaats('NEE', 'FB-03')$$, 'klopt niet');
reset role;

set role service_role;
select proef.weigert('beginnen met een lege stoel', format($$select public.server_begin(%L, '00000000-0000-0000-0000-00000000000a', 1, 'k', '{"families":["FB-01","FB-02"]}', '{}', '{}', '[]', null)$$, :'partij'), 'niet alle plaatsen');
reset role;

set role authenticated;
select proef.als('cleo');
select public.neem_plaats(:'code', 'FB-04');
reset role;
set role supabase_auth_admin;
select proef.klopt('inschrijven voor een volle partij', (select hulp.alleen_met_uitnodiging(jsonb_build_object('user', jsonb_build_object('user_metadata', jsonb_build_object('uitnodiging', :'code')))) ? 'error'));
reset role;
set role authenticated;
select proef.als('dirk');
select proef.weigert('een volle partij', format($$select public.neem_plaats(%L, 'FB-05')$$, :'code'), 'vol');
select proef.weigert('zelf een stoel erbij schrijven', format($$insert into public.stoelen values (%L, 3, 'FB-05', 'mens', auth.uid())$$, :'partij'), 'permission denied');
select proef.weigert('jezelf beheerder maken', 'update public.spelers set beheerder = true', 'permission denied');
select proef.als('anna');
select proef.weigert('een speler die de server nadoet', format($$select public.server_lees(%L, auth.uid())$$, :'partij'), 'permission denied');
reset role;

-- De server begint de partij, Bram doet een geheim bod
set role service_role;
select public.server_begin(:'partij', '00000000-0000-0000-0000-00000000000a', 16, 'kenmerk',
  '{"zaad":"GEHEIMZAAD","families":["FB-01","FB-02","FB-04"]}', '{"vol":"GEHEIM0"}',
  '{"FB-01":{"zicht":{"van":"FB-01"}},"FB-02":{"zicht":{"van":"FB-02"},"zetten":[1]},"FB-04":{"zicht":{"van":"FB-04"}}}',
  '[{"soort":"opzet","tekst":"De partij begint"}]', 'FB-02') as stand \gset
select proef.klopt('de server kent de familie van wie een zet stuurt', public.server_lees(:'partij', '00000000-0000-0000-0000-00000000000b') ->> 'familie' = 'FB-02');
select $$'{"FB-01":{"zicht":{"van":"FB-01"}},"FB-02":{"zicht":{"van":"FB-02","bod":"GEHEIMBOD"},"kan_terug":true},"FB-04":{"zicht":{"van":"FB-04"}}}'$$ as na \gset
select $$'[{"soort":"bod","tekst":"Huis Halden biedt 3","speler":"FB-02"},{"soort":"bod","tekst":"GEHEIMBOD","speler":"FB-02","alleenVoor":"FB-02"}]'$$ as regels \gset
select proef.weigert('een zet voor de familie van een ander', format($$select public.server_zet(%L, 1, '00000000-0000-0000-0000-00000000000a', '{"speler":"FB-02"}', '{}', '[]', '{}', '[]', null, false)$$, :'partij'), 'niet jouw familie');
select public.server_zet(:'partij', :stand, '00000000-0000-0000-0000-00000000000b', '{"soort":"bied","speler":"FB-02","factie":"FA-denktank","munt":3}', '{"vol":"GEHEIM1"}', '[{"vol":"GEHEIM0"}]', :na, :regels, 'FB-02', false) as stand \gset
select proef.weigert('twee keer dezelfde zet', format($$select public.server_zet(%L, 1, '00000000-0000-0000-0000-00000000000b', '{"speler":"FB-02"}', '{}', '[]', '{}', '[]', null, false)$$, :'partij'), 'intussen veranderd');
select proef.weigert('een zicht vergeten', format($$select public.server_zet(%L, 2, '00000000-0000-0000-0000-00000000000b', '{"speler":"FB-02"}', '{}', '[]', '{"FB-02":{"zicht":{}}}', '[]', null, false)$$, :'partij'), 'precies één zicht');
select proef.klopt('geen logboek voor Airtable tijdens de partij', public.server_opslag(:'partij') is null);
reset role;

-- Wat ziet iedereen nu?
set role authenticated;
select proef.als('bram');
select proef.klopt('Bram ziet zijn eigen bod', (select count(*) = 1 from public.zichten where zicht ->> 'bod' = 'GEHEIMBOD') and (select count(*) = 3 from public.gebeurtenissen));
select proef.als('anna');
select proef.klopt('Anna ziet alleen haar eigen zicht', (select array_agg(familie) = '{FB-01}' from public.zichten));
select proef.klopt('Anna ziet dat er geboden is, niet waarop', (select count(*) = 2 and bool_and(tekst !~ 'GEHEIM') from public.gebeurtenissen));
select proef.weigert('de volle stand lezen', 'select * from geheim.standen', 'permission denied');
select proef.weigert('de zetten lezen', 'select * from geheim.zetten', 'permission denied');
select proef.weigert('de stand veranderen', 'update public.partijen set stand = 9', 'permission denied');
select proef.weigert('Bram stopt niet Anna''s partij', format($$select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true), public.stop_partij(%L)$$, :'partij'), 'Alleen wie');
select set_config('realtime.topic', 'partij:' || :'partij', false);
select proef.klopt('Anna krijgt de seintjes, zonder inhoud', (select count(*) > 0 and bool_and(payload::text !~ 'GEHEIM' and private) from realtime.messages));
select proef.als('dirk');
select proef.klopt('Dirk speelt niet mee en ziet niets',
  (select count(*) = 0 from public.partijen) and (select count(*) = 0 from public.stoelen) and (select count(*) = 0 from public.zichten)
  and (select count(*) = 0 from public.gebeurtenissen) and (select count(*) = 0 from realtime.messages) and (select count(*) = 1 from public.spelers));
reset role;

-- Een beheerder die meespeelt, mag ook niets extra's zien
update public.spelers set beheerder = true where naam = 'Dirk';
update public.spelers set beheerder = true where naam = 'Anna';
set role authenticated;
select proef.als('dirk');
select proef.klopt('een beheerder ziet de partij, maar geen enkel zicht', (select count(*) = 1 from public.partijen) and (select count(*) = 0 from public.zichten) and (select count(*) = 0 from public.gebeurtenissen));
select proef.als('anna');
select proef.klopt('een beheerder die meespeelt ziet Brams bod niet', (select bool_and(tekst !~ 'GEHEIM') from public.gebeurtenissen) and (select count(*) = 1 from public.zichten));
reset role;

-- Terugnemen
set role service_role;
select $$'{"FB-01":{"zicht":{"van":"FB-01"}},"FB-02":{"zicht":{"van":"FB-02"}},"FB-04":{"zicht":{"van":"FB-04"}}}'$$ as weer \gset
select proef.weigert('Anna neemt Brams zet terug', format($$select public.server_terug(%L, 2, '00000000-0000-0000-0000-00000000000a', 'FB-01', '{}', '[]', '{}', null)$$, :'partij'), 'eigen zet');
select public.server_terug(:'partij', :stand, '00000000-0000-0000-0000-00000000000b', 'FB-02', '{"vol":"GEHEIM0"}', '[]', :weer, 'FB-02') as stand \gset
select proef.weigert('nog een keer terugnemen', format($$select public.server_terug(%L, 3, '00000000-0000-0000-0000-00000000000b', 'FB-02', '{}', '[]', '{}', null)$$, :'partij'), 'niets dat je');
reset role;
select proef.klopt('de teruggenomen zet blijft bewaard, zijn regels zijn weg', (select teruggenomen from geheim.zetten) and (select count(*) = 1 from public.gebeurtenissen));

-- Opnieuw bieden en afronden
set role service_role;
select public.server_zet(:'partij', :stand, '00000000-0000-0000-0000-00000000000b', '{"soort":"bied","speler":"FB-02","factie":"FA-corporatie","munt":1}', '{"vol":"EINDE"}', '[]', :na, :regels, null, true) as stand \gset
select proef.klopt('Airtable krijgt alleen de zetten die telden', public.server_opslag(:'partij') @> '{"versie":16,"zetten":[{"factie":"FA-corporatie"}]}' and jsonb_array_length(public.server_opslag(:'partij') -> 'zetten') = 1);
select proef.weigert('spelen na het einde', format($$select public.server_zet(%L, 4, '00000000-0000-0000-0000-00000000000b', '{"speler":"FB-02"}', '{}', '[]', '{}', '[]', null, false)$$, :'partij'), 'loopt niet');
reset role;
set role authenticated;
select proef.als('cleo');
select proef.klopt('na afloop is het hele logboek open', (select count(*) = 3 from public.gebeurtenissen) and (select count(*) = 1 from public.zichten));

-- Waarderingen
insert into public.waarderingen (onderdeel_id, onderdeel_soort, beoordelaar_id, moment, partij_id, cijfer) values ('OK-01', 'kaart', auth.uid(), 'gespeeld', :'partij', 4);
insert into public.waarderingen (onderdeel_id, onderdeel_soort, beoordelaar_id, moment, cijfer) values ('OK-01', 'kaart', auth.uid(), 'papier', 2);
select proef.weigert('twee keer hetzelfde oordeel', $$insert into public.waarderingen (onderdeel_id, onderdeel_soort, beoordelaar_id, moment, cijfer) values ('OK-01', 'kaart', auth.uid(), 'papier', 5)$$, 'duplicate');
select proef.weigert('een oordeel op naam van een ander', $$insert into public.waarderingen (onderdeel_id, onderdeel_soort, beoordelaar_id, moment, cijfer) values ('OK-02', 'kaart', '00000000-0000-0000-0000-00000000000b', 'papier', 5)$$, 'row-level security');
select proef.weigert('een oordeel namens een AI', $$insert into public.waarderingen (onderdeel_id, onderdeel_soort, beoordelaar_ai, moment, cijfer) values ('OK-02', 'kaart', 'model', 'papier', 5)$$, 'permission denied');
select proef.als('bram');
select proef.klopt('Bram ziet het gespeelde oordeel, niet het papieren', (select array_agg(moment) = '{gespeeld}' from public.waarderingen));
reset role;

-- Een account verwijderen laat de partij heel
delete from auth.users where email = 'bram';
select proef.klopt('een verwijderd account laat de partij heel', (select count(*) = 3 from public.stoelen) and (select count(*) = 3 from public.spelers));

-- Vangnet: elke tabel in public heeft rijbeveiliging, en anon mag niets
select proef.klopt('elke tabel heeft rijbeveiliging', (select bool_and(relrowsecurity) from pg_class where relkind = 'r' and relnamespace in ('public'::regnamespace, 'geheim'::regnamespace)));
select proef.klopt('zonder login kan er niets', not exists (
  select 1 from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace and has_table_privilege('anon', oid, 'select,insert,update,delete'))
  and not exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('anon', oid, 'execute')));
select proef.klopt('serverfuncties zijn alleen voor de server', not exists (
  select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname like 'server\_%' and has_function_privilege('authenticated', oid, 'execute')));
