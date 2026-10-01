---
name: Editorial Obsidian & Vermilion
colors:
  surface: '#fbf9f6'
  surface-dim: '#dbdad7'
  surface-bright: '#fbf9f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f0'
  surface-container: '#efeeeb'
  surface-container-high: '#eae8e5'
  surface-container-highest: '#e4e2df'
  on-surface: '#1b1c1a'
  on-surface-variant: '#5c403c'
  inverse-surface: '#30312f'
  inverse-on-surface: '#f2f0ed'
  outline: '#906f6b'
  outline-variant: '#e5bdb8'
  surface-tint: '#bc1415'
  primary: '#a3000a'
  on-primary: '#ffffff'
  primary-container: '#c9201d'
  on-primary-container: '#ffdfdb'
  inverse-primary: '#ffb4aa'
  secondary: '#605d61'
  on-secondary: '#ffffff'
  secondary-container: '#e3dee2'
  on-secondary-container: '#646265'
  tertiary: '#534e47'
  on-tertiary: '#ffffff'
  tertiary-container: '#6b665e'
  on-tertiary-container: '#ede5db'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad5'
  primary-fixed-dim: '#ffb4aa'
  on-primary-fixed: '#410001'
  on-primary-fixed-variant: '#930008'
  secondary-fixed: '#e6e1e5'
  secondary-fixed-dim: '#c9c5c9'
  on-secondary-fixed: '#1c1b1e'
  on-secondary-fixed-variant: '#484649'
  tertiary-fixed: '#e9e1d7'
  tertiary-fixed-dim: '#cdc5bc'
  on-tertiary-fixed: '#1e1b15'
  on-tertiary-fixed-variant: '#4a463f'
  background: '#fbf9f6'
  on-background: '#1b1c1a'
  surface-variant: '#e4e2df'
typography:
  display-xl:
    fontFamily: Space Grotesk
    fontSize: 56px
    fontWeight: '600'
    lineHeight: 64px
    letterSpacing: -0.03em
  display-xl-mobile:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-sm:
    fontFamily: Space Grotesk
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: 0em
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: -0.005em
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-caps:
    fontFamily: Space Grotesk
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-mono:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: -0.01em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 2rem
---

## Brand & Style

This design system embodies the rigor of high-end architectural monographs and the precision of fine typography. Built as an executive-tier document operating environment, it rejects generic digital utility in favor of tactile materiality, structural discipline, and editorial gravitas.

The visual style merges **Architectural Modernism** with **Contemporary Editorial Publishing**:
- **Monastic Precision:** High-density, utilitarian controls balanced by generous, considered canvas borders.
- **Physical Document Metaphor:** The canvas behaves like heavy warm-white rag stock, with razor-thin structural borders, precise registration marks, and delicate geometric silhouettes that reference draftsmanship and architectural schematics.
- **Strict Color Restraint:** Blue is entirely banned. Visual tension is achieved solely through obsidian ink against alabaster stone, ignited by a calculated vermilion red accent.

## Colors

The palette is strictly calibrated around structural ink, warm mineral stone, and surgical red accents.

- **Primary (`#C9201D`):** Deep architectural vermilion/crimson. Used strictly for critical call-to-actions, active tool selection, document status flags, revision callouts, and key focus states. It commands attention without vibrating. Hover states shift toward `#E02E2B`; active presses compress down to `#9C1714`.
- **Secondary (`#121114`):** Obsidian ink. Deep, carbon-rich neutral black used for headlines, dominant framing borders, primary toolbars, and heavy editorial contrast.
- **Tertiary (`#F3EBE1`):** Warm bone/blush tint. Applied to subtle structural backdrops, architectural watermark geometry (soft arches, drafted guides), and active secondary surface fills.
- **Neutral (`#FAF8F5`):** Alabaster parchment. Provides the foundational canvas tone, ensuring long reading sessions without ocular fatigue. Layered tiers step down to `#F5F1EB` (surface containers) and `#EFECE6` (structural gutters, inactive inputs).
- **Hairline Border (`#E5DFD7`):** The universal 1px precision boundary that articulates panels, floating inspectors, and table matrices.

## Typography

The type system balances technical mechanical character with effortless long-form legibility.

- **Display & Headings (Space Grotesk):** Engineered, architectural, and definitive. Used with tight negative tracking (`-0.02em` to `-0.03em`) on large scales to mimic Swiss exhibition typography and architectural portfolio binders.
- **Body & Long-form (Hanken Grotesk):** Neutral, crisp, and high-density. Provides superior clarity at compact sizes inside page metadata, inspector sheets, and dense comparative sidebars.
- **Labels & System Meta (Space Grotesk Uppercase):** Rendered in uppercase with generous tracking (`0.08em`) for tool headers, section dividers, page coordinates, scale ratios, and file specs.

## Layout & Spacing

The structural layout uses an architectural drafting grid system:
- **Canvas Shell:** A 3-column asymmetric layout (Document Index & Thumbnails / Central Viewport & Reading Stage / Precision Inspection Desk).
- **Desktop Grid:** 12-column dynamic workbench with `1.5rem` (`24px`) gutters and `2.5rem` (`40px`) margins to preserve an expansive perimeter frame reminiscent of a draftsman's board.
- **Density Tiering:** Document control panels, tool ribbons, and layer trees run on a compact 4px baseline sub-rhythm (`space-xs` = 4px, `space-sm` = 8px, `space-md` = 12px), while reading and presentation views leverage open macro rhythm (`space-lg` = 20px, `space-xl` = 32px).
- **Responsive Adaptations:** Below 1024px, the inspector collapses into an off-canvas drawer. On mobile screens (<768px), the document canvas takes 100% viewport width with a bottom-anchored high-density tool cradle.

## Elevation & Depth

Depth is established through **tonal paper layering and hairline bounding boxes**, deliberately avoiding floating blur heavy aesthetics.

- **Level 0 (Canvas Mat):** Base alabaster stone (`#FAF8F5`). Static background containing faint geometric watermarks (hairline radial arches, 45-degree registration guides).
- **Level 1 (Paper Document Plinth):** Pure white sheets (`#FFFFFF`) with a razor-thin 1px border (`#E5DFD7`) and a subtle, high-density contact shadow: `0 1px 3px rgba(18, 17, 20, 0.04), 0 8px 24px rgba(18, 17, 20, 0.03)`.
- **Level 2 (Panels & Tool Ribbons):** Surface container (`#F5F1EB`) bordered with `#E5DFD7`. No shadow; depth is conveyed entirely via crisp edge contrast against Level 0.
- **Level 3 (Modal Sheets & Contextual HUDs):** High-opacity parchment overlays with an architectural drop: `0 12px 32px rgba(18, 17, 20, 0.08), 0 2px 6px rgba(18, 17, 20, 0.04)`, bordered by `#121114` at hairline thickness to anchor the dialog firmly to the view.

## Shapes

The form language is disciplined and structured:
- **Foundational Corner Radius:** Set to Soft (`roundedness: 1`, `4px`). Sharp enough to evoke precision-cut archival stock, yet finished enough to indicate responsive digital software.
- **Cards, Panels, and Sheets:** Maintain `4px` corner radii (`rounded-sm`), preventing visual distraction within complex grid arrangements.
- **Page Previews:** Sharp `0px` or `2px` corners reflecting natural paper edges.
- **Architectural Motifs:** Background elements feature precise geometric cuts—concentric arcs, 45-degree chamfers on file badges, and circular registration indices.

## Components

- **Buttons:**
  - *Primary:* Solid Obsidian (`#121114`) with White text, changing to Vermilion (`#C9201D`) on hover. 32px or 36px height, 4px corner radius, font `Space Grotesk` 13px medium with fine `0.02em` tracking.
  - *Secondary / Outline:* Alabaster background (`#FAF8F5`), 1px border `#E5DFD7`, text `#121114`. Hover activates `#F3EBE1` surface with `#121114` border.
  - *Accent:* Solid Vermilion (`#C9201D`) reserved solely for irrevocable document actions (Publish, Sign, Flatten, Redact).
- **Input Fields & Search Bars:**
  - Background `#FFFFFF`, 1px border `#E5DFD7`, text `#121114`.
  - Focused state: 1px border `#121114` accompanied by a micro 1px vermilion indicator tick along the left inner edge. Zero glowing box-shadows.
- **Document Page Sheets (Canvas Element):**
  - Rendered with true paper ratio, 1px solid border `#E5DFD7`, resting on canvas background `#FAF8F5`. Margin counters and grid guides rendered in faint vermilion and bone tints.
- **Chips & Tags:**
  - Compact 20px height, rectangular with 2px radius. Background `#F3EBE1`, text `#121114`, font `label-mono`. Active or flagged chips use `#C9201D` text with a 10% vermilion background tint.
- **Checkboxes & Radios:**
  - Square checkboxes (2px radius) and crisp circular radios. 1px border `#121114`. Active state fills `#C9201D` with an architectural crisp white crosshair or dot.
- **Inspector Toolbars & Floating Palettes:**
  - Monolithic surface panels (`#F5F1EB`), delineated by 1px `#E5DFD7` internal dividers. Iconography rendered in 1.25px hairline weights in Obsidian, switching to Vermilion when active.