---
name: jobfit-auth
description: Changes jobfitAI Supabase auth, session redirects, password recovery, and auth email templates. Use when editing sign-in, sign-up, forgot-password, reset-password, auth callback, confirm routes, or emails.
---

# jobfitAI auth

Read the auth section in [architecture.md](../../../architecture.md).

## Steps

1. Keep session work on the existing Supabase server and proxy helpers.
2. After sign-up or the first signup confirmation, send an unfinished account through `postSignUpPath`. Later sign-in and password reset go to `/dashboard`.
3. Recovery links expire after 15 minutes. Use `isPasswordResetExpired` and `recovery_sent_at`. An unreadable timestamp counts as expired. A missing timestamp does not.
4. Recovery confirm and callback land on `/reset-password`. `safeAuthNext` still blocks `/reset-password` as a normal sign-in return path.
5. If email copy changes, update the HTML in `emails/` and the preview at `/email-preview`.
6. Add auth UI strings to all three dictionaries.
7. Run the auth and password-reset tests.

## Rules

- Unsigned workspace visits go to `/sign-in?next=...`.
- Expired recovery signs the session out and shows the expired-link UI.
- Do not print emails, cookies, tokens, or the Supabase project host.

## Done when

- Sign-in, recovery, and expiry still follow the 15-minute window
- Templates and `/email-preview` match
- Auth tests pass
