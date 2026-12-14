---
name: web-design-standards
description: Audits and refactors frontend UI to follow standard, professional web design practices (spacing/type/colour systems, WCAG accessibility, responsive layout, complete component states) and removes the telltale look of AI-generated interfaces. Use this skill whenever the user asks to improve, standardise, polish, clean up, restyle, redesign or "make less AI-looking" any page, dashboard, component or stylesheet, when they say things like "make it look professional" or "fix the frontend", when they mention a localhost page to review, and before building any new UI.
---

# Web Design Standards

Make a frontend look like it was built by a careful product team: consistent, accessible, predictable, and specific to its content. The goal is not decoration. It is removing the arbitrary, generic and inconsistent choices that make an interface read as machine-generated.

## Core stance

- **Standard beats clever.** For application UIs (dashboards, admin panels, forms, tables), users value familiar patterns, density and clarity over novelty. Follow established conventions (WCAG 2.2 AA, Nielsen's heuristics, common app-shell patterns) unless the project's brand says otherwise.
- **Systems, not one-offs.** Every colour, size, space, radius and shadow comes from a token. If a value is missing, add a token on purpose. Never sprinkle literals.
- **Respect what exists.** Detect and reuse the project's stack, component library, tokens and brand colours. Extend them; do not replace them.
- **Specific over generic.** Real labels, real units, real states. Template copy and placeholder data are the biggest giveaway.
- **Restraint.** One accent colour, two or three radii, two shadow levels, one icon set, motion only when it explains a change.

## Guardrails

- Presentation layer only. Do not change business logic, API calls, routing, state management, data shapes, or test expectations unless the user asks.
- Do not add dependencies (UI kits, fonts, icon packs, animation libraries) without asking. Prefer what is already in `package.json`.
- Keep scope tight: the requested page, plus the shared tokens and primitives it needs. Flag problems elsewhere; do not fix them silently.
- Do not invent realistic-looking metrics or names. If data is mocked, say so in the report.
- Work in small steps and keep the app building after each one.
- Never remove a focus outline without a visible replacement. Never convey meaning by colour alone. Never disable zoom.

## Workflow

### Phase 0: Discover the project (read-only)

1. Read `package.json`, `vite.config.*`, `tailwind.config.*` or the main CSS entry, and `tsconfig.json`. Identify the framework, styling approach (Tailwind, CSS Modules, styled-components, MUI, shadcn/ui, Chakra, etc.), router, chart library and icon library.
2. Find existing tokens: CSS custom properties, Tailwind theme, `theme.ts`. Note the brand colour, font and radius already in use.
3. Find the route component for the target page (for `/dashboard`, search the router config) and every component it renders.
4. Run the existing `lint` and `build` (or typecheck) scripts to record a baseline. Note failures that already exist so they are not blamed on your changes.

### Phase 1: Observe the live page

If a browser tool is available and the dev server is running (default `http://localhost:5173/dashboard`; start it with the project's dev script if it is not running):

- Screenshot at 1440, 1024, 768 and 390 px wide.
- Read the browser console for errors and warnings.
- Tab through the page: is focus always visible, is the order logical, is anything unreachable?
- Check hover, focus, active and disabled states, and reachable empty, loading and error states.
- Zoom to 200% and confirm no horizontal scroll at 320 CSS px width.
- Run Lighthouse or axe if available and record the results.

If no browser is available, audit from code and say plainly which checks you could not perform.

### Phase 2: Audit (no edits yet)

Read `references/anti-ai-tells.md` and `references/accessibility-responsive.md`. If the page shows data (KPIs, tables, charts), also read `references/dashboard-patterns.md`.

Group findings by priority:

- **P0, broken or inaccessible:** contrast failures, unlabeled controls, keyboard traps, overflow on mobile, console errors.
- **P1, inconsistent:** ad-hoc spacing, type, colour or radius; mixed icon sets; duplicated components; missing states.
- **P2, polish and AI tells:** gradients, glows, uniform card grids, template copy, gratuitous motion.

For each finding give: location (file and component), what is wrong, why it matters, the fix. Then give a short plan and continue, unless the user asked to approve the plan first.

### Phase 3: Tokens first

Read `references/design-tokens.md`. Create or extend the token layer (CSS variables or the Tailwind theme) to cover spacing, type scale, colour roles, radius, shadow, motion and z-index. Map the project's existing brand values into it. Add dark mode only if the project already supports it or the user asks.

### Phase 4: Refactor in this order

1. **Structure and semantics:** landmarks (`header`, `nav`, `main`), one `h1`, a logical heading hierarchy, real `button`, `a`, `table` and `label` elements.
2. **Layout and spacing:** app shell, grid, alignment, consistent gutters, responsive behaviour.
3. **Typography:** the type scale, weights, line height, line length, tabular numerals for data.
4. **Colour and contrast:** neutral-heavy palette, one accent, semantic colours, AA contrast.
5. **Components and states:** buttons, inputs, tables, cards, badges, navigation, charts, each with default, hover, focus-visible, active, disabled, loading, empty and error.
6. **Motion:** functional only, short, and respecting `prefers-reduced-motion`.
7. **Copy and data presentation:** plain language, specific labels, formatted numbers, dates and units.

After each step, confirm the app still builds and spot-check a screenshot.

### Phase 5: Verify

- Repeat the Phase 1 observations at the same widths and confirm every P0 is fixed.
- Run lint, build and any existing tests.
- Search for leftover hard-coded values and AI-tell patterns (see the grep command in `references/anti-ai-tells.md`).
- Compare before and after screenshots.

### Phase 6: Report

Keep it short: what changed (grouped by area), files touched, tokens added, before and after screenshots, what you intentionally left alone, and decisions needed from the user (brand colour, real data, copy).

## Standards at a glance

| Area | Standard |
|---|---|
| Spacing | 4px base unit; use steps 4, 8, 12, 16, 24, 32, 48, 64 only |
| Type | One family (system stack is fine); 5 to 7 sizes on a fixed scale; 2 to 3 weights; body at least 16px, dense table text at least 14px |
| Line length | 45 to 75 characters for prose |
| Numbers | `font-variant-numeric: tabular-nums`, right-aligned in tables |
| Colour | Neutrals carry about 90% of the UI; one brand accent; semantic success, warning, danger, info; roles not raw hex |
| Contrast | Text 4.5:1 (large text 3:1); UI components, icons and focus rings 3:1 |
| Targets | Minimum 24x24 CSS px (WCAG 2.2); aim for 40 to 44 px for primary touch controls |
| Radius | Two or three values, applied by component size, not one value everywhere |
| Shadow | Two levels at most; prefer borders for separation in dense UIs |
| Breakpoints | Mobile-first; tested at 390, 768, 1024, 1440 |
| Motion | 120 to 250 ms, ease-out, triggered by user actions; none that loops |
| Buttons | One primary action per view region; labels are verbs ("Save changes", not "Submit") |
| Icons | One set, one stroke weight, sizes 16 / 20 / 24; icon-only buttons have accessible names |
| Copy | Sentence case, active voice, no emoji in UI chrome, no exclamation marks |

## Definition of done

- [ ] No colour, spacing, radius or font-size literals outside the token layer
- [ ] Every interactive element has a visible `:focus-visible` style and is keyboard-operable
- [ ] Text and UI contrast pass AA
- [ ] No horizontal scroll at 320 px; layout holds at 390, 768, 1024, 1440
- [ ] Loading, empty and error states exist for every data region
- [ ] One `h1`, landmarks present, no `div` or `span` acting as a button
- [ ] No AI tells from `references/anti-ai-tells.md` remain unless the brand requires them
- [ ] Lint and build pass as they did at baseline or better
