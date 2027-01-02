-- Voor de tabellen die al op Supabase staan. schema.sql heeft dit al.
-- Voegt alleen een functie toe; verandert geen gegevens.
begin;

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
revoke all on function hulp.alleen_met_uitnodiging(jsonb) from public, anon, authenticated, service_role;
grant usage on schema hulp to supabase_auth_admin;
grant execute on function hulp.alleen_met_uitnodiging(jsonb) to supabase_auth_admin;

commit;
