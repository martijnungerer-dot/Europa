-- Voor de tabellen die sinds 29-12-2026 op Supabase staan. schema.sql heeft dit al.
-- Verwijdert geen gegevens.
begin;

create or replace function public.verlaat_partij(p_partij uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.partijen where id = p_partij and status = 'open' for update;
  if not found then raise exception 'De partij is al begonnen'; end if;
  if exists (select 1 from public.partijen where id = p_partij and maker = auth.uid()) then
    raise exception 'Jij hebt deze partij gemaakt: stop de partij als je niet meedoet';
  end if;
  delete from public.stoelen where partij = p_partij and speler = auth.uid();
end $$;

alter table public.stoelen drop constraint stoelen_familie_check,
  add constraint stoelen_familie_check check (familie in ('FB-01', 'FB-02', 'FB-03', 'FB-04', 'FB-05'));

commit;
