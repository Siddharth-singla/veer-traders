# Veer Traders owner guide

## Netlify and Supabase

Use the hosted /sign-in page on the approved site for the online shop. Sign in with the password used at migration. Sessions last eight hours and are separate on each hostname. Keep a private copy of the password in a password manager. Never send it to support. Sign out on shared devices.

The hosted catalogue uses the Mumbai Supabase project veer-traders-retail. Changes in the local SQLite version after import do not sync to this project. Use the hosted dashboard for future shop edits. The public catalogue checks for changes on focus, through notifications from other tabs and every minute on the hosted site. Reload to check immediately.

The remaining Windows instructions cover the independent local copy. The local rotate command cannot reset the hosted password. See [cloud operations](CLOUD.md) before a release or recovery.

## What is available

Customers can browse without signing in. The dashboard at /owner returns 404 unless the owner is authenticated. Use /sign-in for password setup and future sign-ins. There is no registration page. Keep the password private and sign out before sharing the browser.

The previous owner.html is a local JSON editor. It cannot update the running database. Keep it for preparing an initial import only. With VEER_DB unset, the site still reads the original files and the dashboard displays a setup notice. If VEER_DB points at a missing or unreadable file, fix that setting or restore the database. Do not clear it to recover a configured shop, as that would bring back the old file catalog.

## This PC is already initialized

Use Start Veer Traders.cmd only when the server is stopped. Visit [the local sign-in page](http://127.0.0.1:3181/sign-in) and use your existing password. This database already has password authentication configured. The initial setup key cannot sign you in or reset that password. Never share a signed-in browser profile.

Keep [the catalogue](http://127.0.0.1:3181/products) open in another window while editing. Save the brand first, then add its products. Check that the brand and each product you intend to show are visible. Hide a brand to take all its models off the site while retaining the records. Resolve linked products before permanently removing the brand. An active catalogue tab checks for changes every four seconds and again on focus. Other devices will need access to the same server after an approved launch.

## One-time local setup on this Windows computer

Use a private terminal with Node 24.19 or a newer compatible Node 24 release. Open PowerShell in the veer project folder. The local release build has already been made. For a fresh checkout run npm.cmd ci and npm.cmd run build first.

The commands below create owner access **only when you choose to run them**. Use a private non-synced directory accessible only to your Windows account. The example uses your local app data directory. Never place the database in public, a Git repository or a shared cloud drive.

```powershell
$private = Join-Path $env:LOCALAPPDATA 'VeerTraders'
New-Item -ItemType Directory -Force -Path $private | Out-Null
$env:VEER_DB = Join-Path $private 'catalogue.sqlite'
node manage.mjs init "$env:VEER_DB"
```

Copy the one-time random owner key directly into a password manager. Do not paste it into chat, commit it, forward it or put it in a browser URL. Close the private terminal after setup if others use the computer. The command refuses to overwrite an existing file. It seeds the existing 30 brand suggestions and category links, with zero model records in the supplied products.json. Those brand suggestions come from the prior project and still need review. Hide unconfirmed ones before launch.

Start the owner-enabled shop on a separate local port so it can coexist with the original read-only preview. In a new terminal set the variable each time before starting.

```powershell
$env:VEER_DB = Join-Path $env:LOCALAPPDATA 'VeerTraders\catalogue.sqlite'
node --import ./local-preview.mjs node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3181
```

Open [owner sign-in](http://127.0.0.1:3181/sign-in) and [the same server's catalog](http://127.0.0.1:3181/products). The local launcher redirects old 3180 catalogue links to 3181. Do not start a separate preview on 3180. Localhost is private to this computer. Never expose this HTTP port to the internet. Leave SITE_URL unset for loopback. For a shared host use the deployment steps below.

## Daily use

1. Sign in at /sign-in with your password. A session lasts eight hours. Use Sign out on each shared device.
2. Open **Brands**. Search by name and choose Edit, or use Add brand. Category suggestions are optional. Turn on public visibility only for approved brands. Save. A visible brand can be listed for enquiries without claiming any specific inventory.
3. Open **Products → Add product**. Choose the brand and category, enter the name and add the exact model, useful description and authorized photo if known. Images may be JPEG, PNG or WebP up to 3 MB and 20 megapixels. They are re-encoded as WebP with a maximum edge of 1200 px. Retain originals and permission records privately.
4. Leave the price blank unless verified. If entering a price in rupees, check the confirmation box after checking it today. To withdraw a price clear it and save. No automated stock, offer or warranty assumptions are added.
5. Review the preview. New records start hidden. Save hidden to finish later, or select public visibility and save to show the record. Both product and brand must be visible. Review /products, /brands and the detail link on a fresh load. The customer's WhatsApp button drafts the brand, product and model for review. No message goes out automatically.
6. Use Edit to update, hide, restore or permanently remove. Product URLs survive renames. Hidden product URLs return 404. Hiding a brand hides every linked product and dashboard-uploaded photo from public requests. Showing it restores only individually visible products. Brand deletion stays blocked while any linked product exists, including hidden products. Reassign those via Edit product or remove them individually. A deletion requires confirmation. Restore from backup if necessary.
7. A save updates the database immediately. Visible catalogue tabs check for updates every four seconds and when focused. Saves also notify other tabs in the same browser. If two devices edit the same catalog version, the later save is rejected. Copy unsaved text privately, reload and reapply the edit. If a session expires, sign in again. Eight failed attempts within one minute temporarily limit sign-in globally.

## Shared hosting and approval

Use one continuously running Node 24 server with a private, durable local disk and a stable HTTPS origin. SQLite here is a single-host design for a small shop. All devices connect to that same server. Do not sync the SQLite file between devices or put independent copies behind a load balancer. The application reads one versioned catalog document per request and stores images separately. Monitor disk, response sizes and latency as the catalog grows. A multi-instance or serverless deployment needs a separate migration to shared storage such as managed Postgres with private object storage and authorization.

1. Obtain hosting, DNS, owner-access and publishing approval. Confirm provider commercial terms and disk persistence. No service was provisioned. [SQLite permits commercial use](https://www.sqlite.org/copyright.html). Existing business-authorized hardware can avoid new subscriptions. Hosting, internet, electricity, backups and domains may still cost money. [Vercel Hobby terms](https://vercel.com/legal/terms) exclude this commercial site. Vercel Functions and the earlier Netlify serverless option are unsuitable for this local-file database.
2. Secure the private directory to the application service account. Initialize once on that host using an absolute private path, or transfer a consistent backup privately and rotate the key. Set VEER_DB to that absolute path in the service environment. Configure SITE_URL to the exact approved HTTPS origin without a trailing slash at build and runtime. Keep CONTACT_ENABLED and STAFF_NOTIFY unset. The optional Supabase callback service is unrelated to catalog access.
3. Put TLS in front of Next, preserve the external Host header, reject unknown hosts and restrict direct Node access. Block caching of /owner, /api/owner and /api/images. Respect dynamic page cache headers. Allow a 4.2 MB JSON body for image saves. Disable request body and cookie logging, set upstream rate limits and keep dependencies patched. Never send the owner key through HTTP on a shared network.
4. Before switching DNS, verify secure cookies, origin rejection, sign-out, backup restore, cross-device refresh, accessibility and the published pin/phone. Test indexability only on the final approved origin. No remote session or live publication has been performed.

## Backups and recovery

Run from the project directory with VEER_DB set. Keep dated encrypted backups on separate protected storage before changes and daily. Backup files include session hashes and uploaded photos. Never publish backups. Back up any legacy public/images files separately. Those preexisting static files keep their direct URLs, even if a related row is hidden.

```powershell
$backup = "$env:VEER_DB-$(Get-Date -Format yyyyMMdd-HHmmss).bak"
node manage.mjs backup "$env:VEER_DB" "$backup"
```

To recover, stop the app, retain the current database, restore a known-good backup to a fresh private file, set VEER_DB to the restored path, rotate the owner key and restart. Check the visible catalog and hidden items. Rotate immediately if the owner key is lost or exposed. If you forget your password, the rotate command below invalidates all sessions and replaces the password with a temporary owner key. This prints only in your private terminal. Use that new key at /sign-in and create a new password. Owner Key.cmd cannot retrieve a rotated key.

```powershell
node manage.mjs rotate "$env:VEER_DB"
```

## Repeatable checks

Run npm.cmd run lint, npm.cmd run build, npm.cmd run types and node tests/catalog.cjs. With Chrome, playwright-core and axe-core available to Node, run node tests/owner.cjs from the project root. It launches an isolated local test server on 3194 with synthetic data, an ephemeral key and a temporary database. Use a clean test environment without production secrets. Run tests/browser.cjs against the local read-only preview per README.md. The tests do not initiate messaging. The hosted TLS reverse proxy, real devices, and operational backup recovery still need verification on the chosen host.

## Delete one callback request

Expand Callback requests and select Delete enquiry on the intended record. Verify the name, phone and time before confirming. Cancel keeps the request. Confirmation permanently removes only that database record. Gmail copies and filters are independent and unchanged. This requires Supabase migration 004.
