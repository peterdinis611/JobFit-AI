# Page dependency trees

## `/`
Entry: `src/app/page.tsx`
- `src/components/landing-header.tsx`
  - `src/components/brand-mark.tsx`
  - `src/components/theme-toggle.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/sheet.tsx`

## `/sign-in`
Entry: `src/app/sign-in/page.tsx`
- `src/components/auth-shell.tsx`
  - `src/components/brand-mark.tsx`
  - `src/components/theme-toggle.tsx`
  - `src/components/ui/card.tsx`
  - `src/components/ui/alert.tsx`
- `src/components/auth-form.tsx`
  - `src/components/password-field.tsx`
  - `src/components/form-error.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/input.tsx`
  - `src/components/ui/label.tsx`

## `/sign-up`
Entry: `src/app/sign-up/page.tsx`
- same as `/sign-in` plus SignUpForm in `auth-form.tsx`

## `/dashboard`
Entry: `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/layout.tsx`
  - `src/components/app-shell.tsx`
    - `src/components/brand-mark.tsx`
    - `src/components/theme-toggle.tsx`
    - `src/components/sign-out-button.tsx`
    - `src/components/ui/sidebar.tsx`
- `src/components/page-header.tsx`
- `src/components/stat-card.tsx`
- `src/components/resume-form.tsx`
- `src/components/match-form.tsx`
- `src/components/reveal.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/empty.tsx`

## `/resume`
Entry: `src/app/(app)/resume/page.tsx`
- app layout / AppShell
- `src/components/page-header.tsx`
- `src/components/resume-form.tsx`
- `src/components/ui/card.tsx`

## `/analyses`
Entry: `src/app/(app)/analyses/page.tsx`
- app layout / AppShell
- `src/components/analysis-browser.tsx`
  - `src/components/delete-analysis-button.tsx`
  - `src/components/ui/table.tsx`
  - `src/components/ui/badge.tsx`
  - `src/components/ui/input.tsx`

## `/analyses/[id]`
Entry: `src/app/(app)/analyses/[id]/page.tsx`
- app layout / AppShell
- `src/components/score-stamp.tsx`
- `src/components/analysis-detail.tsx`
- `src/components/copy-button.tsx`
- `src/components/delete-analysis-button.tsx`
