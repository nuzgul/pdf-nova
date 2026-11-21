# Design system

The visual language is the Stitch design system **"Editorial Obsidian & Vermilion"** of the homepage
(`design/stitch/pdf_nova_5_workflows_architectural_geometry/DESIGN.md`), applied to every page since the homepage
redesign. The older Stitch project "Paperly Mobile PDF Toolkit" (`3398896760604376403`, indigo + Inter) still supplies
the screen layouts under `design/stitch/<screen>/{screen.png, code.html}`, not the colours or fonts.

## Tokens (`src/styles/tokens.css`)

Tailwind v4 `@theme` tokens keep the Stitch (Material 3) role names, so Stitch class names work unchanged
(`bg-surface-container-low`, `text-on-surface-variant`, `text-title-sm`, …).

| Group      | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color      | Material 3 roles. Light: `primary #a3000a`, `primary-container #c9201d` (vermilion), `surface #fbf9f6` (alabaster), `on-surface #1b1c1a`, `on-surface-variant #5c403c`, `outline #906f6b` (borders/icons only: 4.28:1 as text), `hairline #e5dfd7`. Dark (`[data-theme=dark]`): `surface #131215` (obsidian), `on-surface #e9e4e1`, `primary #ff9e92`; fills (`--background-color-*`) keep their light values so white labels stay readable |
| Type scale | `headline-xl/lg/md/sm`, `title-md/sm`, `section-header`, `body-lg/md/sm`, `label-md/sm`. Each sets size, line height, tracking **and weight**. There is no `title-lg`: use `headline-sm`.                                                                                                                                                                                                                                                   |
| Radius     | `sm .25rem`, `lg .375rem`, `xl .5rem`, `2xl .75rem`, `3xl 1rem` (precise, paper-like corners)                                                                                                                                                                                                                                                                                                                                               |
| Spacing    | `space-2xs` … `space-2xl` (0.25–2rem) plus Tailwind defaults                                                                                                                                                                                                                                                                                                                                                                                |
| Shadows    | v3 names kept (`shadow-sm` / `shadow` / `shadow-md` …); `shadow-sm` is the owner's 5-layer soft shadow (2026-10-16), the same in both themes                                                                                                                                                                                                                                                                                                |
| Motion     | `fade-in`, `sheet-up`, `@keyframes progress`; all disabled under `prefers-reduced-motion`                                                                                                                                                                                                                                                                                                                                                   |

Fonts: Hanken Grotesk (text, `--font-body`) and Space Grotesk (headings, labels, buttons, `--font-heading`),
self-hosted via `next/font/local` in `src/app/[lang]/layout.tsx`: no layout shift, no third-party font requests.
Readable text is never below 11 px; 11 px only for the label/eyebrow tokens (`label-sm`, `section-header`).

**Theme (light/dark):** the inline script in `src/app/[lang]/layout.tsx` sets `<html data-theme>` before first paint
(no flash): a manual choice (`localStorage['pdfnova-theme']`, ThemeToggle) wins; otherwise the system setting, which
it keeps following live until the visitor chooses. `dark:` utilities follow `data-theme` (globals.css). Signed-in
choices are also saved to the account (`user.theme`, `PATCH /api/account/me`) and applied on a device that has no
choice yet (AccountMenu). Tests: `tests/e2e/theme.spec.ts`, `tests/e2e/preferences.spec.ts`.

Prettier sorts classes with `prettier-plugin-tailwindcss`, using `globals.css` as the theme (`.prettierrc.json`), so
token classes are ordered canonically. `cn()` is a plain joiner (no tailwind-merge), so avoid conflicting classes.

**Motion (home redesign, 2026-11-21):** `--ease-standard` for state changes, `--ease-emphasized` (fast start, long
landing, no overshoot) for things that arrive: cards, popovers (`animate-pop-in`), the tab pill, the theme switch.
Only `transform` and `opacity` move; hover effects sit behind `@media (hover: hover) and (pointer: fine)`; nothing
loops without the visitor's action; the reduced-motion rule in `globals.css` stills everything. The theme change is
a circle opening from the switch (View Transitions API, `data-theme-switch` on `<html>`), a 280 ms colour fade
where the API is missing, instant with reduced motion.

**Shared chrome treatments (`src/styles/chrome.css`):** the header search field and its results panel
(`.tool-search*`; it folds into a round button when its slot is under 150 px, by container query), the sun/moon
switch (`.theme-toggle*`), the drop card's frame and illustration (`.upload-zone`, `.ug-*`; states from
`data-drag` / `data-ready`).

**Home catalog (`features/home/architectural/catalog.css`):** one accent per category, all in the red family
(`--cat-edit`, `-convert`, `-organize`, `-security`, `-sign`, `-ai`, light and dark values), exposed as `--cat` on
`[data-catalog-group]`: it tints the icon tile, the category number and the hover light, nothing else. Cards keep
the owner-approved border (`outline-variant`) and `--shadow-card`; radius 14 px (flagship 18 px, chips full).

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
| `ToolSearchField` (`/`, ⌘K)                                      | `components/layout/`                 | Header combobox; ranking in `features/tools/tool-search.ts`, rows in `app/tool-finder-shared.tsx`   |
| `AppShell`, `AppNavLink`, `ToolFinder` (⌘K)                      | `components/layout/app/`             | 256 px sidebar, honest "Local mode" pill                                                            |
| `ThemeToggle`                                                    | `components/ui/`                     | Sun/moon morph, circular theme change                                                               |
| `QuickStartDropzone`, `UploadGlyph`                              | `features/tools/components/`         | Drop card; illustration states follow the real drag and selection                                   |
| `CatalogFilter`                                                  | `features/home/architectural/`       | Home category tabs (tablist, sliding pill, arrows), entrance of the cards                           |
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
