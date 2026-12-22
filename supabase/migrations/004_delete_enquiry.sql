-- Keep existing gateway permissions and require an active owner session at deletion.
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
 elsif op='deleteEnquiry' then
  if public.veer_store('check',args) is distinct from 'true'::jsonb then return null; end if;
  if jsonb_typeof(args->'id') is distinct from 'number' or (args->>'id') !~ '^[1-9][0-9]{0,15}$' then
   raise invalid_parameter_value;
  end if;
  delete from veer_private.contact_messages where id=(args->>'id')::bigint;
  return to_jsonb(found);
 elsif op='inbox' then
  if public.veer_store('check',args) is distinct from 'true'::jsonb then return null; end if;
  return (select coalesce(jsonb_agg(m order by m.id desc),'[]'::jsonb) from
    (select * from veer_private.contact_messages order by id desc limit 50) m);
 end if;
 return public.veer_store(op,args);
end $$;
