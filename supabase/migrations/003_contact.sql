create table veer_private.contact_messages (
 id bigint generated always as identity primary key,
 consent_at timestamptz not null default now(),
 name text not null check(length(name) between 1 and 80),
 phone text not null check(phone ~ '^[6-9][0-9]{9}$'),
 email text check(length(email)<=254), city text check(length(city)<=80),
 message text not null check(length(message) between 1 and 800)
);
alter table veer_private.contact_messages enable row level security;
revoke all on veer_private.contact_messages from public,anon,authenticated;
create index contact_time on veer_private.contact_messages(consent_at);
create or replace function public.veer_gateway(op text,args jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 secret text:=current_setting('request.headers',true)::jsonb->>'x-veer-key';
begin
 if secret is null or length(secret)<>64 or not exists (select 1 from veer_private.app_key where fingerprint=sha256(convert_to(secret,'UTF8'))) then
  raise insufficient_privilege;
 end if;
 if op='contact' then
  if args->>'consent' is distinct from 'on' then raise insufficient_privilege; end if;
  perform pg_advisory_xact_lock(80192413);
  if (select count(*) from veer_private.contact_messages where consent_at>now()-interval '1 minute')>=20
  or (select count(*) from veer_private.contact_messages where phone=args->>'phone' and consent_at>now()-interval '1 hour')>=5 then return 'false'::jsonb; end if;
  insert into veer_private.contact_messages(name,phone,email,city,message)
  values(args->>'name',args->>'phone',args->>'email',args->>'city',args->>'message');
  return 'true'::jsonb;
 elsif op='inbox' then
  if public.veer_store('check',args) is distinct from 'true'::jsonb then return null; end if;
  return (select coalesce(jsonb_agg(m order by m.id desc),'[]'::jsonb) from
    (select * from veer_private.contact_messages order by id desc limit 50) m);
 end if;
 return public.veer_store(op,args);
end $$;
