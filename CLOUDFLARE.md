# Cloudflare production and review

The shop Worker serves https://veertradersmorinda.in and https://veer-traders-morinda.veer-traders.workers.dev. Owner login is /sign-in. A new domain requires signing in again because cookies are host-specific. Use this production dashboard for category changes. The earlier review Worker and Netlify still share the database but their code can lag behind. Both Cloudflare environments use the same Supabase verification function named veer-preview-login. Preserve it even if retiring the review site.

## Domain transition

Cloudflare manages the root and www as Worker custom domains in the dashboard. Keep workers_dev enabled. Leave the SITE_URL secret in place. Run node tests/domains.cjs before changing routing. Verify both certificates, the public pages, sign-in and the contact flow before retiring any fallback.

PRIMARY_DOMAIN set to veertradersmorinda.in selects the custom domain for indexing. Otherwise workers.dev remains primary. Check robots.txt on each host. Only one should advertise the sitemap. Use --domain with tests/production.cjs and tests/categories.cjs for the custom domain and pass its full URL to hosted and navigation checks. Verify www redirects with the path and query preserved. Leave REDIRECT_LEGACY unset until the transition is approved and verified. Setting it to yes enables permanent redirects of legacy page reads when the custom domain is primary. Cached redirects can outlive a rollback. Keep the custom domain serving even if the primary setting must revert.

Catalogue version 45 merged the single duplicate motor category into motors and corrected Sandwich Toaster while preserving its original URL. All 65 brand links were retained. On the original Windows account run scripts/backup-shop.ps1 to save a manual encrypted snapshot. Verify it with -VerifyFile and the full path. Weekly mode retains eight weekly snapshots. Windows user protection ties decryption to that account. Test restoration separately before any live overwrite.

## Google Analytics

The free GA4 web stream for veertradersmorinda.in uses the public measurement ID in PUBLIC_GA4_ID in the production Wrangler config. Keep enhanced measurement off. Automatic events can include search terms and duplicate client navigation. The older Next.js analytics flag is separate and should stay off. To pause Google collection for new page loads, set PUBLIC_GA4_ID to an empty string and redeploy. Leave the Search Console tag in place.

Only the indexed public storefront offers optional analytics. The Google tag loads after consent. The footer lets visitors change that choice. Do Not Track and Global Privacy Control prevent initialization. Cloudflare's aggregate counters are separate. The sign-in page, dashboard and preview do not load the Google tag.

Run node edge/test.cjs after building to test with a mocked tag. For an authorized live test, node tests/analytics.cjs G-4VBCK64PD2 --live generates a visit and checks the Google responses, including batched events. Verify the page paths separately under Reports → Realtime pages. A successful network response alone does not prove report visibility. Test traffic may appear in reports.

## Production maintenance

Deployments are manual from this Cloudflare worktree. Build with npm run edge:build and run the local tests below. For an approved production release use node_modules/.bin/wrangler.cmd deploy --config wrangler.production.jsonc --keep-vars. The default config targets review. Never copy a SITE_URL between environments. Indexing is enabled only on the exact production origin for public storefront pages. Use node tests/production.cjs, node tests/categories.cjs, node tests/hosted.cjs https://veer-traders-morinda.veer-traders.workers.dev and node tests/navigation.cjs https://veer-traders-morinda.veer-traders.workers.dev to verify. The category smoke test expects the 28 categories visible at launch. Update expected groups if the range changes. The production test posts an empty invalid form to check rejection. No valid enquiry is sent by these tests.

Rollback a code regression from Cloudflare Worker version history for veer-traders-morinda. Select a working version that includes its secret bindings. The initial empty deployment lacked settings. Leave Netlify available as fallback. Rollback does not undo stored data. Catalogue version 44 retained all names, URLs and brand links, adding icon identifiers to 16 custom categories. Previous groups were Other for Microwave Oven and Electrical for Juicer Mixer Grinder, Inverter and Room Heater. If needed, change only the relevant metadata on the latest catalogue using a version guard and bump the version. Never restore an older complete snapshot over later shop edits.

## Review environment


Only veer-traders-review.veer-traders.workers.dev is the preview. Leave the Netlify domain, DNS, GitHub main, billing and Supabase tables alone. The preview is publicly reachable with indexing discouraged. It uses real shop data. An owner edit or a valid contact submission affects the same database used by Netlify.

## Local verification

Use the project lockfile and installed Node tools. Run npm run edge:build, node edge/verify.test.cjs, node edge/test.cjs, node tests/feedback.cjs, npm run types and npm run lint. Browser checks require playwright-core on NODE_PATH and installed Chrome. The Worker fixture intercepts database requests and substitutes an isolated sign-in service. The verifier test runs the TypeScript handler with a fake gateway. Neither proves remote authentication or SMTP delivery. Next app type checks exclude the Worker and Supabase runtimes.

## Preview deployment

The Worker reuses the shop React views, shared catalogue operations and contact route. edge/build.mjs bundles server and browser independently. Deploy only with the reviewed wrangler.jsonc and wrangler deploy --keep-vars. Keep server secrets in encrypted Worker settings. Required names include SITE_URL (exact origin), SUPABASE_URL, VEER_SERVER_KEY, VEER_PUBLISHABLE_KEY, STAFF_NOTIFY, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_EMAIL and TO_EMAILS (single approved inbox). Never bundle server settings or commit CLI state.

Deploy only supabase/functions/veer-preview-login/index.ts using supabase functions deploy veer-preview-login --project-ref keqnipwnkhmawifsmhbz --use-api --no-verify-jwt. This function uses the existing server gateway for authorization before reserving an attempt. It checks the existing password verifier and registers only the digest of a new session. Do not apply migrations or reset passwords. No function secrets need to be pasted into the editor.

## Release gates

Run node tests/hosted.cjs and node tests/navigation.cjs with the preview origin as the argument. Confirm the owner can sign in privately. Send only the authorized fictional enquiry, check the staff inbox independently of the SMTP response and confirm deletion of only that entry. Dashboard deletion leaves email intact. Verify logout and signed-out denial again. Review indexing rules, canonical URL, sitemap and free usage before any separate cutover. Roll back just the Worker through its version history if needed. Worker rollback does not undo database edits or sent email.

## Staff notifications

On Workers, lib/staff-mail.ts opens a certificate-checked TLS socket to smtp.gmail.com on port 465 with the hostname supplied for SNI. Nodemailer handles authentication and sending. Keep the standard transport for other hosts outside Workers. Run node tests/staff-mail.cjs and node tests/feedback.cjs offline. The contact route stores the enquiry first. A successful save with notified=false requires checking the owner inbox manually. Never automatically resubmit a saved enquiry. SMTP acceptance alone cannot confirm inbox placement. Use an authorized unique test reference and check the designated inbox separately.

