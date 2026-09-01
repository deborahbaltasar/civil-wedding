# Wedding Website

Responsive wedding website built with React, Vite, TypeScript, and Tailwind CSS. The gift registry uses Supabase for shared availability and Asaas for real-time Pix payments.

## Development

A Vite development server is normally already running on `$PORT` (default `8443`). Do not start another server unless the existing one is unavailable.

- Development: `pnpm run dev`
- Type checking: `pnpm exec tsc --noEmit`
- Production build: `pnpm run build`
- Preview: `pnpm run preview`

Before finishing a code change, run TypeScript, the production build, and `git diff --check`. The installed `oxfmt` version can incorrectly remove separators from inline TypeScript object types, so do not run it across the project without reviewing and revalidating the result.

## Project structure

- `src/main.tsx` — React entrypoint and global CSS import.
- `src/App.tsx` — Main application UI, gift checkout, reservation dialogs, and celebrations.
- `src/index.css` — Tailwind CSS v4 import, global styles, themes, and animations.
- `src/data/siteConfig.ts` — Wedding content and public site configuration.
- `src/data/gifts.ts` — Gift types and Supabase client operations.
- `src/data/giftStores.ts` — External gift-store links.
- `src/lib/supabase.ts` — Browser Supabase client using public environment variables.
- `public/robots.txt` — Prevents search-engine indexing of this private event website.
- `supabase/config.toml` — Edge Function authentication configuration.
- `supabase/functions/` — Server-side payment, webhook, status, and cleanup logic.
- `supabase/migrations/` — Append-only database schema and data history.
- `supabase/reset-test-reservations.sql` — Manual development helper; do not run against production without explicit authorization.

## Frontend conventions

This project uses React 19 and Tailwind CSS v4 through `@tailwindcss/vite`. Use Tailwind utility classes in JSX and keep global styles or theme rules in `src/index.css`. No Tailwind or PostCSS configuration file is required.

- Keep the scrapbook visual language consistent: paper textures, muted colors, handwritten accents, subtle rotations, dashed borders, and washi tape.
- Reuse existing components and color values before introducing new UI patterns.
- Use project-styled dialogs instead of native `alert`, `confirm`, or `prompt` calls.
- Preserve keyboard access, focus behavior, dialog semantics, and reduced-motion support.
- Ensure JSX tags and braces are balanced.
- Use double quotes for strings containing apostrophes, or escape the apostrophe.
- Export application-level components as default exports.

## Supabase

Supabase is the source of truth for gift availability and reservations. The browser must use only the publishable key. Administrative operations and secret credentials belong exclusively in Edge Functions.

### Database rules

- Treat applied migrations as immutable. Add a new timestamped migration instead of editing an applied file.
- Commit every migration that has been applied remotely so local and remote history remain aligned.
- Preserve payment records when hiding or archiving gifts.
- Keep Row Level Security enabled and expose only the minimum required operations.
- Gift quota changes must be atomic and protected against over-reservation.
- Archived gifts use `gifts.is_active = false`; they must not be publicly readable or reservable.

### Edge Functions

- `create-asaas-pix` — Reserves quotas and creates a unique static Pix QR Code.
- `asaas-webhook` — Authenticates Asaas events and confirms, cancels, or refunds reservations.
- `check-pix-status` — Polls the reservation status and reconciles with Asaas if a webhook is delayed.
- `expire-pending-pix` — Releases quotas held by expired or abandoned Pix checkouts.
- `_shared/` — Shared Asaas, Supabase admin-client, CORS, and JSON response helpers.

Deploy only the functions changed by the task. Database changes must be applied with `supabase db push` after review. Never expose or print remote secrets during verification.

### Required secrets

The following values belong in Supabase Edge Function Secrets and must never be committed, logged, placed in browser code, or shared in screenshots:

- `ASAAS_API_KEY`
- `ASAAS_BASE_URL`
- `ASAAS_WEBHOOK_TOKEN`
- `PIX_CLEANUP_TOKEN`
- Supabase service-role or secret keys

Local `.env` files, `supabase/.temp/`, build output, and dependency directories must remain ignored by Git.

## Asaas Pix integration

The checkout uses an Asaas static Pix QR Code with an exact value, one permitted payment, a short expiration, and an external reference to the Supabase reservation. It does not require collecting the guest's CPF.

- Production API base URL: `https://api.asaas.com/v3`
- Sandbox API base URL: `https://api-sandbox.asaas.com/v3`
- Sandbox and production accounts, API keys, Pix keys, and webhooks are independent.
- Never hardcode an Asaas API key or webhook token.
- Validate the `asaas-access-token` webhook header before processing an event.
- Confirm a gift only after Asaas reports a Pix payment with status `RECEIVED`, the expected QR Code ID, and the exact expected amount.
- Webhook processing must be idempotent; duplicate event IDs must not duplicate quota updates.
- Keep status polling as a fallback for delayed webhooks, not as the only confirmation mechanism.
- Do not trust payment values, IDs, statuses, or guest-provided data without server-side validation.

## Reservations and checkout behavior

- Shared quota totals come from Supabase and update through Realtime.
- Manual reservations receive an unguessable cancellation token stored in the same browser that created the reservation.
- A guest can cancel only a manual reservation for which that browser holds the token.
- Cancellation returns the reserved quantity atomically and removes the reservation from the local confirmation summary.
- Pix confirmation UI must remain available across page refreshes and must wait until the tab is visible before starting celebration animations.
- Never mark a Pix as paid based only on the browser callback or elapsed time.

## Security and privacy

- Do not collect CPF unless a future payment flow strictly requires it.
- Do not store personal or payment data in the frontend beyond the minimum needed for the current session or cancellation capability.
- Never include secrets, full tokens, API keys, service-role keys, or payment payloads in commits, logs, screenshots, or assistant responses.
- Preserve unrelated user changes and avoid destructive database or Git operations without explicit authorization.
- For production payment tests, clearly state that real money and Asaas fees may be involved.

## Git conventions

- Write every commit message in English, including type, scope, subject, and body.
- Prefer concise Conventional Commit subjects, for example: `feat: allow reservation cancellations`.
- Keep commits focused and include required migrations with the corresponding application change.
- Run the validation commands before committing.
- Scan staged changes for embedded credentials before committing.
- Do not rewrite or force-push published history unless the user explicitly authorizes it.
