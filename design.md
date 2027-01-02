# jobfitAI design

This is the live product look. Use it when changing UI. `.superdesign/` holds older drafts and is not the source of truth.

## Direction

Paper desk. Warm paper canvas, ink type, one green accent. The page should feel like a printed CV on a desk: quiet surfaces, clear stamps for verdicts, restrained motion.

Audience: job seekers who want a direct fit answer before they apply.

## Type

- Family: Hanken Grotesk via `--font-hanken`, loaded in `src/app/layout.tsx`
- Weights: 400, 500, 600, 700
- Display headlines are large and tight. Body stays readable. Labels can be small uppercase with tracking
- Keep `latin` and `latin-ext` so Slovak and Czech render

## Color

Tokens live as CSS variables in `src/app/globals.css` and StyleX vars in `src/styles/tokens.stylex.ts`. Components read the StyleX tokens. Theme class is `.dark` from `next-themes`.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#f5f1e8` | `#11100e` |
| Paper / card | `#fcfaf5` | `#1b1916` |
| Ink | `#181612` | `#f4efe6` |
| Muted | `#61584e` | `#b8afa2` |
| Primary / fit | `#0e6b4e` | `#34c78e` |
| Partial | `#a3570e` | `#e3a23c` |
| Miss / destructive | `#b83229` | `#ef6b61` |
| Highlight | `#f0c36a` | `#f0c36a` |
| Rule / border | `#dfd6c7` | `#332f29` |

Primary green is the brand accent: score, verdict, and the main action. Fit, partial, and miss keep those three colors on stamps, bars, and pipeline status.

Toast fills: light `#fcfaf5`, dark `#25221d`.

## Shape and density

- Radius token: `--radius: 0.75rem`
- Cards and sheets sit on paper with a hairline border
- Workspace is a sidebar plus a working column, with dense tables where the data is a list
- Collapsed sidebar width is `--sidebar-width-icon: 4.25rem`
- Landing and auth keep a paper shell. Auth is a split: sample verdict on the left, form on the right

## Layout language

- `/` shows the product: resume field, opening field, sample fit
- Workspace pages share `PageHeader`, crumbs, and the app sidebar
- Analyses is a ledger: search, filters, score bars, status stamps
- Pipeline is a four-column board: saved, applied, interview, rejected
- Status pages (`401`, `404`, `429`, `500`, `502`, `503`) share one card with a stamped code
- Resume upload is a paper tray: sheet, fold, crop marks, scan, stamp

## Motion

- Prefer one load reveal over scattered hover tricks
- Score stamp, theme toggle, dropzone, and toasts already use Motion or CSS
- Honor `prefers-reduced-motion`
- CSP blocks React inline `style` attributes in production. Motion and other CSSOM writes are the path that already works

## Implementation rules

1. Put `stylex.create` and `stylex.keyframes` in `src/styles/`, mirroring the source path as `*.stylex.ts`.
2. Merge leftover class names with `sx(className, ...styles)` from `src/lib/sx.ts`. Spreading `stylex.props()` after a className drops the class.
3. Keep tokens, resets, third-party CSS (`driver.js`, `sileo`), and ancestor `.dark` overrides in `globals.css`. StyleX cannot target an ancestor `.dark`.
4. Dark landing and onboarding backgrounds stay on `.landing-home` / `.onboarding-home` plus a `.dark` override.
5. Icons come from `@/components/icons`. That barrel is `"use client"`.
6. Headless primitives stay on `radix-ui`. Do not bring Tailwind or shadcn back.
7. Visible copy comes from the EN/SK/CS dictionaries. Cover-letter language stays independent of the UI locale.
8. Use landmarks and labels: skip link, `nav`, `main`, labelled sections, `aria-current` on the active nav item.

## Do

- Keep the paper / ink / green identity in both themes
- Recolor score bars and stamps by verdict
- Keep language flags decorative (`aria-hidden`)
- Add new UI copy to `en.ts`, `sk.ts`, and `cs.ts` together

## Avoid

- Inter, Roboto, Arial, system UI stacks, Space Grotesk
- Purple-on-white gradients and generic dashboard card grids
- Hardcoded English in components when a dictionary key exists
- Inline width styles for the sidebar
- Temporary preview routes left in the tree after QA
