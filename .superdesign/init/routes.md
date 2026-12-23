# Routes

Next.js App Router in `src/app`.

| Path | File | Layout | Summary |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` | root | Marketing landing with paper-sheet hero |
| `/sign-in` | `src/app/sign-in/page.tsx` | root | Sign-in card |
| `/sign-up` | `src/app/sign-up/page.tsx` | root | Sign-up card |
| `/dashboard` | `src/app/(app)/dashboard/page.tsx` | `(app)` + AppShell | Resume upload, job paste, stats |
| `/resume` | `src/app/(app)/resume/page.tsx` | `(app)` + AppShell | Saved resume |
| `/analyses` | `src/app/(app)/analyses/page.tsx` | `(app)` + AppShell | Analysis history |
| `/analyses/[id]` | `src/app/(app)/analyses/[id]/page.tsx` | `(app)` + AppShell | Match result |

Redirects: `/prihlasenie` → `/sign-in`, `/registracia` → `/sign-up`, `/cv` → `/resume`, `/analyzy` → `/analyses`.
