# jobfitAI design system

## Product

jobfitAI is a job-fit workspace. A person uploads a resume, pastes a job opening, and gets a match score, a verdict (`Fit` / `Partial` / `Miss`), gaps, resume edits, and a cover letter. The live code still says Fits until the rename is implemented.

Audience: job seekers who want a direct answer before they apply.

Key pages:
- `/` marketing landing
- `/sign-in`, `/sign-up`
- `/dashboard` resume + opening workspace
- `/resume` saved resume
- `/analyses` history
- `/analyses/[id]` match result

Jobs to be done:
- Save a resume once
- Compare it with a new opening quickly
- Read a verdict, gaps, edits, and a cover letter
- Return to past analyses

## Current implemented identity (reproduction source of truth)

This is the live product look. Use it only when reproducing the current UI.

- Product name still live in code: Fits
- Type: Hanken Grotesk 400/500
- Dark-first Night studio already implemented
- Canvas `#0b0e1a`, surfaces `#12162a` / `#1a2039`, hairline `#2a3358`
- Ink `#f4efe8`, muted `#9aa3c2`, accent `#f9a3c0`
- Landing: comparison workspace with resume pane, opening pane, score 72
- Brand mark: 28px pink square with `F`, word `Fits`
- Auth: split verdict + form
- App: dark sidebar workspace

Do not treat this current identity as the next redesign target.

## Approved redesign direction: Night studio

User selected Night studio: dark product UI, sharp score, dense fast dashboard.

- Mode: dark-first. Light mode may exist later; first screens are night.
- Canvas: near-black navy `#0b0e1a`
- Surface: `#12162a` and `#1a2039`
- Hairline: `#2a3358`
- Ink: `#f4efe8`
- Muted: `#9aa3c2`
- Accent: `#f9a3c0` used for score, verdict, and the primary action only
- Danger/miss: `#ff6b70`
- Fit: `#f9a3c0`; Partial: `#c9a0b0`; Miss: `#ff6b70`
- Type: keep Hanken Grotesk. Display numbers at 64–96px, body 15–17px, labels 12–13px uppercase tracking
- Radius: 0 on marketing, 2px on product controls
- Density: compact rows, 8/12/16/24 spacing, no 90svh empty bands
- Motion: one page-load stagger, score count-up, no scattered hover tricks
- Brand mark: keep the `F` square + `Fits` wordmark
- Forbidden: Inter, Roboto, Arial, system UI, Space Grotesk, purple gradients, paper-sheet poster, receipt slips, fake contact footer

## Layout language for Night studio

- Landing shows the product: two panes (resume / opening) and a live score, not a magazine sheet
- Auth is a split: left verdict preview, right form
- Dashboard is a workspace, not a card grid: saved resume, paste opening, run comparison, latest verdict
- Analyses is a dense table/list with verdict chips
- Result page leads with the score numeral, then gaps, edits, cover letter

## Motion

- Load: header, then score, then panes
- Hover: 1px hairline brightens; no bounce
- Reduced motion: no count-up, no stagger

## Requested landing direction: jobfitAI light marketing

The user asked for a landing page in the style of the attached Indeed homepage screenshot, and for the product to be named jobfitAI. This direction is the landing target. It is inspiration, not a clone.

Composition to borrow from the reference pixels:
- Light, airy full-page canvas with a soft blue wash
- Clean top nav: wordmark left, a few text links, rounded Sign in on the right
- Huge friendly headline, black, with the brand word in blue and a hand-drawn underline
- Short supporting lines under the headline
- One large white rounded action bar, split into two fields plus a blue search/analyze button
- Popular-action links under the bar
- Right-side color panel with floating cards over a hero visual
- Decorative dotted cluster in a corner

jobfitAI translation of that composition:
- Product name: jobfitAI. Never show Indeed, Fits, or the Indeed logo.
- Wordmark: jobfitAI. The `AI` or brand word may sit in blue. A small rounded mark is allowed only if it is original to jobfitAI.
- Headline idea: Check if your resume fits with jobfitAI.
- Action bar: Resume (upload or paste) and Opening (paste the job), plus Analyze. This is the product analog of the what/where search.
- Popular links: sample roles such as Frontend, Product, Data.
- Floating cards: a chat-like prompt and a match confirmation, using jobfitAI copy such as a partial/fit score. Do not copy Indeed card text.
- Right visual: a bright color block with floating cards. Do not reuse the Indeed person, red sweater, or that photograph.
- Nav: How it works, Sample fit, Sign in, Upload resume.
- Keep the product actions: create account, sign in, upload resume, paste opening.

Tokens for this landing:
- Canvas: `#f4f7ff` to `#e7eefc`
- Ink: `#111318`
- Muted: `#4b5568`
- Accent blue: `#1f5eff`
- Accent blue deep: `#1746c7`
- Success/match green: `#1f8a4c`
- Surface: `#ffffff`
- Hairline: `#d7e0f2`
- Radius: 16–999px on marketing controls; search bar and Sign in are rounded
- Type: Hanken Grotesk. Display headline 56–80px, weight 500–700. No Inter, Roboto, Arial, system UI, or Space Grotesk.
- Motion: one page-load stagger for headline, bar, and floating cards
- Theme toggle may remain, but this landing is designed light-first

Dashboard, auth, and app chrome stay Night studio until the user asks to restyle them. This request is the landing page and the jobfitAI name.

## Requirements

- English copy
- Keep existing routes and product actions
- Theme toggle remains available
- Landing brand is jobfitAI. Do not copy Indeed trademarks, logo, or photography.
