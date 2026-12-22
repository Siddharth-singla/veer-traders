-- Only hash the server's dedicated, random 256-bit credential. Never grant access to tables.
create table veer_private.app_key (singleton boolean primary key default true check(singleton), fingerprint bytea not null check(octet_length(fingerprint)=32));
alter table veer_private.app_key enable row level security;
revoke all on veer_private.app_key from public,anon,authenticated;
create function public.veer_gateway(op text,args jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 secret text:=current_setting('request.headers',true)::jsonb->>'x-veer-key';
begin
 if secret is null or length(secret)<>64 or not exists (select 1 from veer_private.app_key where fingerprint=sha256(convert_to(secret,'UTF8'))) then
  raise insufficient_privilege;
 end if;
 return public.veer_store(op,args);
end $$;
revoke all on function public.veer_gateway(text,jsonb) from public,authenticated;
grant execute on function public.veer_gateway(text,jsonb) to anon;
