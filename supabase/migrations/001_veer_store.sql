create schema veer_private;
revoke all on schema veer_private from public, anon, authenticated;
create table veer_private.catalogue (
 singleton boolean primary key default true check(singleton),
 state jsonb not null check(jsonb_typeof(state->'brands')='array' and jsonb_typeof(state->'items')='array' and (state->>'version')::int>0)
);
create table veer_private.owner (
 singleton boolean primary key default true check(singleton),
 verifier text not null check(verifier ~ '^scrypt[$][0-9a-f]{32}[$][0-9a-f]{128}$'),
 since timestamptz not null default now(), attempts int not null default 0
);
create table veer_private.sessions (
 digest text primary key check(digest ~ '^[0-9a-f]{64}$'), expires timestamptz not null
);
create index on veer_private.sessions(expires);
create table veer_private.pictures(id uuid primary key, body bytea not null);
alter table veer_private.catalogue enable row level security;
alter table veer_private.owner enable row level security;
alter table veer_private.sessions enable row level security;
alter table veer_private.pictures enable row level security;
revoke all on all tables in schema veer_private from public, anon, authenticated;

-- Server-only RPC. No grants to browser keys. Serialize writes and check the session at commit.
create function public.veer_store(op text, args jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 valid boolean;
 state_now jsonb;
 candidate jsonb;
 proof text;
 image_id uuid;
begin
 if op='reserve' then
  update veer_private.owner set
   attempts=case when since<=now()-interval '1 minute' then 1 else attempts+1 end,
   since=case when since<=now()-interval '1 minute' then now() else since end
  where attempts<8 or since<=now()-interval '1 minute' returning verifier into proof;
  return to_jsonb(proof);
 elsif op='login' then
  if not exists(select 1 from veer_private.owner where verifier=args->>'proof' for update) then return 'false'; end if;
  update veer_private.owner set attempts=0 where singleton;
  delete from veer_private.sessions where expires<=now() or digest=args->>'session';
  insert into veer_private.sessions values(args->>'next',now()+interval '8 hours');
  return 'true';
 elsif op='version' then
  return (select state->'version' from veer_private.catalogue);
 elsif op='catalogue' then
  return (select state from veer_private.catalogue);
 end if;
 select exists(select 1 from veer_private.sessions where digest=args->>'session' and expires>now() for share) into valid;
 if op='check' then return to_jsonb(valid); end if;
 if op='image' then
  image_id:=(args->>'id')::uuid;
  select state into state_now from veer_private.catalogue;
  if valid or exists(select 1 from jsonb_array_elements(state_now->'items') i
     join jsonb_array_elements(state_now->'brands') b on i->>'brandId'=b->>'id'
     where i->>'id'=image_id::text and i->>'visible'='true' and b->>'visible'='true' and i->>'photo'='upload')
  then return (select to_jsonb(encode(body,'base64')) from veer_private.pictures where id=image_id); end if;
  return null;
 end if;
 if not valid then return null; end if;
 if op='owner' then return (select state from veer_private.catalogue); end if;
 if op='logout' then delete from veer_private.sessions where digest=args->>'session'; return 'true'; end if;
 if op='save' then
  select state into strict state_now from veer_private.catalogue for update;
  candidate:=args->'state';
  if (candidate->>'version')::int is distinct from (state_now->>'version')::int+1 then return 'false'; end if;
  if exists(select 1 from jsonb_array_elements(candidate->'items') i
   where not exists(select 1 from jsonb_array_elements(candidate->'brands') b where b->>'id'=i->>'brandId'))
   or exists(select 1 from jsonb_array_elements(candidate->'items') i group by i->>'slug' having count(*)>1)
   then raise exception 'Invalid product references'; end if;
  if args ? 'imageId' then
   image_id:=(args->>'imageId')::uuid;
   if args->>'image' is null then delete from veer_private.pictures where id=image_id;
   else insert into veer_private.pictures values(image_id,decode(args->>'image','base64'))
    on conflict(id) do update set body=excluded.body;
   end if;
  end if;
  update veer_private.catalogue set state=candidate where singleton;
  return 'true';
 end if;
 raise exception 'Unknown operation';
end $$;
revoke all on function public.veer_store(text,jsonb) from public, anon, authenticated;
grant execute on function public.veer_store(text,jsonb) to service_role;
