# Design system

The UI source of truth is the Stitch project **"Paperly Mobile PDF Toolkit"** (ID `3398896760604376403`). Its export
is committed under `design/stitch/<screen>/{screen.png, code.html}`. `design/stitch/paperly_refined_2026/DESIGN.md`
describes the visual language.

## Tokens (`src/styles/tokens.css`)

Tailwind v4 `@theme` tokens are copied 1:1 from the Stitch Tailwind config, so Stitch class names work unchanged
(`bg-surface-container-low`, `text-on-surface-variant`, `text-title-sm`, …).

| Group      | Notes                                                                                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color (47) | Material 3 roles: `primary #3525cd`, `primary-container #4f46e5`, `surface #faf8ff`, `on-surface #131b2e`, the `surface-container-*` ladder, `*-fixed`, `error`, `tertiary`, `outline*`, `inverse-*` |
| Type scale | `headline-xl/lg/md/sm`, `title-md/sm`, `section-header`, `body-lg/md/sm`, `label-md/sm`. Each sets size, line height, tracking **and weight**. There is no `title-lg`: use `headline-sm`.            |
| Radius     | `sm .25rem`, `lg .5rem`, `xl .75rem`, `2xl 1rem`, `3xl 1.5rem`                                                                                                                                       |
| Spacing    | `space-2xs` … `space-2xl` (0.25–2rem) plus Tailwind defaults                                                                                                                                         |
| Shadows    | Pinned to Tailwind **v3** values so Stitch's `shadow-sm` / `shadow` / `shadow-md` look identical under v4                                                                                            |
| Motion     | `fade-in`, `sheet-up`, `@keyframes progress`; all disabled under `prefers-reduced-motion`                                                                                                            |

Font: Inter (variable, latin subset) is self-hosted via `next/font/local` with `adjustFontFallback`, which avoids
layout shift and third-party font requests.

**Theme (light/dark):** the inline script in `src/app/[lang]/layout.tsx` sets `<html data-theme>` before first paint
(no flash): a manual choice (`localStorage['pdfnova-theme']`, ThemeToggle) wins; otherwise the system setting, which
it keeps following live until the visitor chooses. `dark:` utilities follow `data-theme` (globals.css). Signed-in
choices are also saved to the account (`user.theme`, `PATCH /api/account/me`) and applied on a device that has no
choice yet (AccountMenu). Tests: `tests/e2e/theme.spec.ts`, `tests/e2e/preferences.spec.ts`.

Prettier sorts classes with `prettier-plugin-tailwindcss`, using `globals.css` as the theme (`.prettierrc.json`), so
token classes are ordered canonically. `cn()` is a plain joiner (no tailwind-merge), so avoid conflicting classes.

## Icons

- Material Symbols (outlined, 400) as **inline SVG paths**. `scripts/generate-icons.mjs` runs before
  `dev`/`build`, scans the source for `name="…"` / `icon: '…'` literals and `ic_*` identifiers, and writes
  `src/components/icons/paths.ts`.
- Server components: `<Icon name="merge" />` (`components/icons/Icon.tsx`, server-only).
- Client components: `import { ic_merge } from '@/components/icons/paths'` → `<SvgIcon d={ic_merge} />`.
- Icons missing from the npm package are cached in `scripts/icons-extra/*.svg`.
- Conditional icon names (`cond ? 'a' : 'b'`) are **not** detected. Use two literal JSX branches or `ic_*` imports.

## Components

| Component                                                        | Where                                | Notes                                                                                               |
| ---------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `Button` / `buttonClasses`                                       | `components/ui/Button.tsx`           | Variants `primary`, `solid`, `tonal`, `neutral`, `ghost`, `inverse`, `danger`; sizes `sm`/`md`/`lg` |
| `Badge`, `Eyebrow`                                               | `components/ui/Badge.tsx`            | Free/Pro badges come from `EntitlementService`                                                      |
| `SiteHeader`, `SiteFooter`, `MobileNavDrawer`                    | `components/layout/`                 | Drawer uses native `<dialog>`                                                                       |
| `AppShell`, `AppNavLink`, `ToolFinder` (⌘K)                      | `components/layout/app/`             | 256 px sidebar, honest "Local mode" pill                                                            |
| `ToolCard`, `ToolHero`, `ToolSeoContent`, `UnavailableWorkspace` | `features/tools/components/`         |                                                                                                     |
| `StudioPanel`, `SectionLabel`, `CountChip`                       | `features/workspace/StudioPanel.tsx` | The Stitch "studio" card                                                                            |
| `AddFilesZone` (compact / hero)                                  | `features/workspace/`                | Real `<input type=file>` behind a label; picks up pre-hydration selections                          |
| `PageGrid`, `PageThumbnail`                                      | `features/workspace/`                | Lazy pdf.js thumbnails (IntersectionObserver)                                                       |
| `StampPreview`                                                   | `features/workspace/`                | Live overlay preview on a real page render (`onDark` for dark backdrops)                            |
| `ProcessingNotice`, `ErrorNotice`, `ResultCard`                  | `features/workspace/Feedback.tsx`    | `onDevice` / `checksumNote` props keep local vs cloud wording truthful                              |
| `CheckboxSetting`, `SelectSetting`, `TextSetting`, `Segmented`   | `features/workspace/Settings.tsx`    |                                                                                                     |

## Studio layout pattern

Most Stitch tool screens share a 3-column studio: settings (3/12), preview or canvas (6/12), summary and action
(3/12). On small screens the columns stack: settings, then preview, then action. The main action is a full-width
`bg-primary` button with an icon, labelled "<Verb> & Download".

## Honesty rules (product-wide)

Stitch mockups contain invented data: user names, storage quotas, sync providers, encryption badges, compliance
certifications and usage stats. **Do not reproduce claims the product can't back up.** Keep the layout, but replace
invented data with real state or an honest empty or not-configured state. Examples: the dashboard KPI cards show
tab memory, local tool count, real cloud-service status and plan; the Files page's "cloud drives" became tab
memory, device downloads and "Cloud storage: not set up".

## Comparing with Stitch

```bash
npm run design:render                          # renders design/stitch/*/code.html → design/.renders/ (git-ignored)
npm run design:compare -- /merge-pdf merge_collate   # app running on :3000; route + screen substring [--widths=1440,390]
```

`code.html` references use the Tailwind CDN, so the render script compiles them with local Tailwind v3 and inlines
fonts. Only claim a screen "matches Stitch" after a side-by-side comparison. See HANDOFF for which screens have been
compared.
