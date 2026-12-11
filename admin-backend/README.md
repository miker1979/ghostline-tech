# Ghostline Admin — staging setup

This is a separate Cloudflare Worker, not a GitHub Pages login page. The existing website and Formspree remain unchanged until the Worker has been configured and tested. No credentials, customer data or private records belong in Git.

## Setup
1. Create a Cloudflare account (or use Ghostline's own account), enable Workers/D1 and Zero Trust Access. Do not use the client's account. From admin-backend run npm install, npx wrangler login and npx wrangler d1 create ghostline-admin.
2. Copy wrangler.example.toml to wrangler.toml. Fill the database ID. Set the Worker hostname (workers.dev or a Ghostline-owned custom domain) and REVIEW_HOST to its exact hostname. Keep the public website origin as https://ghostlinetech.com.
3. In Zero Trust Access, add a self-hosted application for the Worker hostname and path /admin/* (NOT the public review or API paths). Allow only the owner's exact email using a trusted identity provider or one-time PIN. Set the team URL, application AUD and matching ADMIN_EMAIL in wrangler.toml. The Worker independently verifies signature, issuer, audience, expiry and email on every admin route; no bypass or demo password. Use a short session lifetime. Disable unused preview routes.
4. Create a Turnstile widget for the exact Worker hostname. Set its public site key in the config. Run npx wrangler secret put TURNSTILE_SECRET and enter the secret locally, never in chat or Git.
5. Run npm run check, npx wrangler d1 migrations apply ghostline-admin --remote, then npm run deploy. Keep the printed Worker URL.
6. Test /admin/ from a private browser: unauthenticated access must be blocked or redirected; only your allowed email should work. Confirm /admin/api/reviews and /admin/api/projects reject unauthenticated requests. Test /review with an explicitly marked test submission, check pending status and consent enforcement, test publish/unpublish and confirm public API results contain no private fields. Test project save/draft/publication and confirm consent enforced. Do not publish fake testimonials.
7. After tests, wire the website's reviews/portfolio JavaScript to the public JSON endpoints and replace the current Formspree review form with the verified Worker review intake. This cutover is intentionally NOT included until the real Worker URL and configuration are known. Contact Formspree remains unchanged. Existing Formspree review submissions can be handled manually; no automatic migration.

## Routes
/admin/ private dashboard; /admin/api/* authenticated same-origin API; /review public Turnstile-protected review form; /api/public/reviews and /api/public/projects public read-only projections.
Review publication requires consent; any rating can be approved. Portfolio drafts and approved text/link projects supported. Image uploads (R2) and deletion/retention tooling are not yet implemented. Review moderation and project publishing will affect the public website only after integration and cutover. The database currently has no automatic retention policy; establish retention/deletion procedures before collecting real submissions. No admin credentials, secrets or customer PII in commits.
