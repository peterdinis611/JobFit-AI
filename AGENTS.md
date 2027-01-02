# jobfitAI agent notes

Read these before changing the product:

- [architecture.md](architecture.md) for routes, data, auth, match, and security
- [design.md](design.md) for the live paper / ink / green UI
- `.cursor/skills/jobfit-ui` for StyleX, i18n, and layout work
- `.cursor/skills/jobfit-data` for Drizzle, RLS, and workspace queries
- `.cursor/skills/jobfit-match` for resume match and job import
- `.cursor/skills/jobfit-auth` for Supabase auth and recovery mail

Reply to the user in Slovak unless they write in another language. Do not commit unless asked. Do not print secrets, cookies, database URLs, resume ids, user ids, or the Supabase project host.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
