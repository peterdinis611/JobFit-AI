---
name: jobfit-ui
description: Implements jobfitAI UI with StyleX, paper/ink/green tokens, EN/SK/CS copy, and the live layout rules. Use when changing pages, components, styles, theme, toasts, landing, auth screens, workspace chrome, or README screenshots.
---

# jobfitAI UI

Read [design.md](../../../design.md) before changing look or layout.

## Steps

1. Read `design.md` and the nearest existing component plus its `src/styles/**/*.stylex.ts` file.
2. Add or edit StyleX only under `src/styles/`. Keep `stylex.create` out of components.
3. Apply styles with `stylex.props` or `sx(className, ...)`. Keep leftover classes through `sx`.
4. Add user-facing strings to `src/lib/i18n/dictionaries/en.ts`, `sk.ts`, and `cs.ts` in the same shape.
5. Use `@/components/icons` and existing `src/components/ui/*` primitives.
6. Verify the changed screen in the browser. Check light and dark when color or theme changed. Delete any temporary preview route before finishing.

## Rules

- Theme is class `.dark`. StyleX cannot style from an ancestor `.dark`; keep those overrides in `globals.css`.
- Production CSP blocks inline `style` attributes. Prefer StyleX or CSSOM.
- Collapsed sidebar width stays `4.25rem` in CSS.
- Cover-letter language is independent of the UI locale.
- Landing language switcher shows flags. Flags are decorative.

## Done when

- The screen matches `design.md`
- EN/SK/CS dictionaries still share the same keys
- Browser check covered the changed flow
- No preview route remains
