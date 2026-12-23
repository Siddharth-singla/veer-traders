# Veer Traders · Morinda

Cloudflare serves the production shop. See [CLOUDFLARE.md](CLOUDFLARE.md) for releases and domain checks. The Netlify fallback uses the root Next.js app. Start every change from current main and merge it normally. Never deploy legacy/ or force-push an older branch. The archived source is excluded from TypeScript and Next.js tracing. See CLOUD.md for production operations. Run node tests/release.cjs before building.

## Owner dashboard

In production sign in at /sign-in. Open Brands, edit or add a brand, expand Categories, enter a name, choose the group and click Add category. Save the brand with each desired category checked. A custom category appears publicly only while linked to a visible brand or visible product of a visible brand. It remains available for reuse. Check Callback requests on the dashboard for the latest 50 enquiries. Refresh for new submissions.

### Local testing


Use [OWNER.md](OWNER.md) to initialize the persistent SQLite catalogue, sign in at /sign-in, manage visibility, rotate credentials and back up the shop. Production uses Supabase. The file workflow below is only for the initial seed or standalone read-only mode.

On this configured Windows computer use Start Veer Traders.cmd and port 3181. The optional file-only tests below use a separate mode. Never run a second file-only preview alongside the active shop.

## Run and verify

Use Node 24 and npm 11 in this folder. No credentials required. On Windows use npm.cmd. In a fresh checkout run these in order.

```
npm ci
npm run lint
npm run build
npm run types
npm audit --omit=dev
node tests/catalog.cjs
npm start -- -H 127.0.0.1 -p 3180
```

Open http://127.0.0.1:3180. For changes stop the preview before rebuilding, or use npm run dev -- -p 3180 -H 127.0.0.1. In a separate terminal with Chrome installed, install playwright-core and axe-core in an isolated temporary test directory and copy tests/browser.cjs there. Run node browser.cjs there against the default local build. Browser probes use fabricated questions and block external requests. Never run the submission checks on a production endpoint.

## Prepare seed products offline

1. Keep products.json and public/images backed up together. Open owner.html locally, choose products.json and select a row or Add a model. Enter the real model and date checked. Keep the permanent slug unchanged. Brand, name, category, checked date and approval flag are required. Leave unknown prices, stock or terms empty. Only mark approved after confirming every field. Uncheck approval to withdraw a row. Save each edit before switching rows.
2. Put only authorized photos in public/images as lowercase WebP files, e.g. model-code.webp. Strip metadata and verify the image matches the exact variant. Record the license privately. Anything in public is public. Never put customer details or confidential drafts in a public Git repository. Unapproved entries remain in source and may exist in server bundles.
3. Download the complete JSON, then validate and import from the project directory. Use a new filename for exports. The import makes a dated .bak of the old file. Inspect the diff and rebuild. This file workflow does not update an initialized dashboard database. Limit file access and branch approval to trusted maintainers.

```
node catalog.mjs export ../prior.json
node catalog.mjs import ../updated.json
node tests/catalog.cjs
npm run build
```

4. Check the category, product page, search, price, photo and WhatsApp text before approving publication. In file-only mode products are static until rebuilt. Dashboard changes apply on the next request. Recheck stock and prices daily or omit them. Offers require an end date and hide after that day in India on JS clients. Remove expired offers from source too. Never repurpose a URL. Redirect retired slugs to the relevant successor in Next configuration when appropriate.
5. categories.json carries over original brand suggestions and adds shopping questions. Owner should approve these references. Keep category order aligned with icons in app/store.tsx and choices in owner.html. The importer caps files at 2,000 models. Profile payload and search latency well before that size. Use pagination or a read-only search index if needed.

## Configuration and privacy

Leave SITE_URL unset for previews. These default to noindex and localhost canonicals. For an approved launch set SITE_URL at build and runtime to the exact HTTPS origin without a path or trailing slash. This enables indexing. Never let a staging origin inherit this setting. Verify /robots.txt, /sitemap.xml and page source after build. The only schema is Store with the visible name, locality, state, country, phone and origin. Add exact address, hours and geo only once confirmed and displayed. No product offers or review schema are claimed.

CONTACT_ENABLED and STAFF_NOTIFY must stay unset. The WhatsApp question is built locally and handed to WhatsApp on click. No analytics, message scheduler or tracking pixel is installed. Language and theme use local storage. Before enabling callback collection, approve purpose, retention, deletion contact and privacy notice, including processor and provider logs. Deploy an edge rate limit with trusted client identification, request size cap, spam protection, deduplication and monitoring first. Origin validation alone cannot prevent automated abuse.

The optional POST endpoint accepts same-origin application/json only, max 4 KiB, validated name, Indian mobile, question and explicit callback consent. Keep server environment secrets out of git, previews, browser bundles and logs. Only after a separate staging review set CONTACT_ENABLED=yes, SUPABASE_URL to the project HTTPS origin and SUPABASE_SECRET_KEY to a server-only Supabase secret key. Never put a privileged key in NEXT_PUBLIC variables. Review existing contact_messages schema and back up first. Confirm nullable old email/city fields, protected unique id, timestamp and consent columns. Proposed hardening for review in a separate staging database only:

```sql
begin;
alter table public.contact_messages add column if not exists consent_at timestamptz;
alter table public.contact_messages add column if not exists purpose text;
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated, public;
grant insert on public.contact_messages to service_role;
commit;
```

Inspect inherited grants, policies, functions and views. Test anonymous and signed-in read/write denial, invalid origin, oversized input, network failure and one synthetic insert. Privileged keys bypass RLS. Use isolated project scope and MFA for authorized staff. [Supabase RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security). No live database was inspected or changed. The optional staff alert uses STAFF_NOTIFY=yes, SMTP_HOST, SMTP_USER, SMTP_PASS, FROM_EMAIL and fixed TO_EMAILS over TLS port 465 after saving. It omits customer details. Leave disabled without explicit authorization. The old optional email and city inputs were removed to minimize data. A saved record can outlive a failed staff notification, so check the restricted inbox.

## Photography

[Kitchen by Sebastian Graser](https://unsplash.com/photos/a-kitchen-with-wooden-cabinets-and-a-stainless-steel-refrigerator-baVYzWPbk5I) and [laundry room by Alex Tyson](https://unsplash.com/photos/a-washer-and-dryer-in-a-white-room-umpXfytkTQo), under the [Unsplash License](https://unsplash.com/license). These illustrate home use. They do not show Veer Traders premises or its inventory. Do not upload them to the Business Profile as shop photographs.

## Maintenance

Weekly, inspect broken links, phone and pin, listings, expired offers, search coverage and any opted-in inbox. Monthly, review advisories, test dependency updates on a branch, check backups and test a restore. The installed ESLint 9 line reported end of support during install. Check plugin compatibility before upgrading. Keep the lockfile. Original dependency files in legacy are archival. Review any Git integration for accidental auto-deploys before pushing. See the accompanying Audit and Launch guides.
