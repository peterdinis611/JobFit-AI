# Extractable components

## BrandMark
- Source: `src/components/brand-mark.tsx`
- Category: layout
- Description: Fits wordmark with F glyph
- Extractable props: href (string, default: "/")
- Hardcoded: F glyph, Fits label, CSS classes

## LandingHeader
- Source: `src/components/landing-header.tsx`
- Category: layout
- Description: Marketing header with Fit/Steps/Next links and Upload resume CTA
- Extractable props: none required
- Hardcoded: nav labels, CTA text, colors

## AppShell
- Source: `src/components/app-shell.tsx`
- Category: layout
- Description: Authenticated sidebar shell with Dashboard, Resume, Analyses
- Extractable props: name (string)
- Hardcoded: nav items, Fits label

## AuthShell
- Source: `src/components/auth-shell.tsx`
- Category: layout
- Description: Centered auth card on navy canvas
- Extractable props: title (string), description (string)
- Hardcoded: navy background, card layout

## PageHeader
- Source: `src/components/page-header.tsx`
- Category: basic
- Description: Page title, description, optional action
- Extractable props: title (string), description (string)
- Hardcoded: typography classes
