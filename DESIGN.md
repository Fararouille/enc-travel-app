# ENC Travel App — Design System

Native iOS/Android shell for the ENC Travel website (French Egypt travel agency, est. 1985 Cairo).

## 0. Research Log

- Embedded refs: **skipped** — the user supplied a complete visual/UX contract (brand tokens navy `#0B1F3A` / gold `#C9A227` / sand `#F6F1E7`, exact copy, screen inventory, interaction rules). The ENC brand IS the Layer B; no external brand reference applies.
- Lazyweb: **skipped** — this is a native app shell (tab bar + screens), not a marketing page; layout grammar is the platform-native tab pattern, not a web layout to harvest.
- Imagen drafts: **skipped** — hero is a CSS/SVG composition (navy gradient + gold sun-glow), no bitmap hero required by the contract.
- ui-ux-db: **skipped** — palette and type are fixed by the brand contract; no lookup needed.

## 1. Atmosphere & Identity

A quiet, confident travel companion — "Nile at dusk". Deep navy surfaces carry warm gold light like the sun dropping behind the river; sand paper tones give the content a sun-warmed, papyrus feel. The signature is the **gold-on-navy hero glow**: a radial gold bloom rising from the bottom edge of the navy hero, with the wordmark set in a serif display face — the one moment that reads "Egypt, premium, since 1985". Everything else stays native-quiet: system UI type, restrained shadows, one gold accent per surface.

## 2. Color

### Palette

| Role | Token | Value | Usage |
|------|-------|-------|-------|
| Brand/navy | `--enc-navy` | `#0B1F3A` | Header, hero base, primary surfaces |
| Brand/navy-700 | `--enc-navy-700` | `#123056` | Hero gradient stop, links |
| Brand/navy-800 | `--enc-navy-800` | `#0E2747` | Hero gradient stop |
| Brand/navy-900 | `--enc-navy-900` | `#081527` | Hero gradient stop, header top |
| Brand/gold | `--enc-gold` | `#C9A227` | Active tab icon, CTA gradient, stars |
| Brand/gold-dark | `--enc-gold-dark` | `#A8861D` | Active tab icon (contrast on white) |
| Brand/gold-soft | `--enc-gold-soft` | `#E8D48B` | Header subtitle, CTA gradient top |
| Brand/sand | `--enc-sand` | `#F6F1E7` | App background, URL bar |
| Brand/sand-soft | `--enc-sand-soft` | `#EFE7D6` | Skeleton blocks, icon chips |
| Neutral/white | `--enc-white` | `#FFFFFF` | Cards, tab bar |
| Text/ink | `--enc-ink` | `#1A1A1A` | Body text |
| Text/muted | `--enc-muted` | `#6B7280` | Captions, URLs, inactive tabs |
| Status/danger | `--enc-danger` | `#B91C1C` | Swipe-to-remove, destructive |
| Status/success | `--enc-success` | `#15803D` | Confirmations |

### Rules
- Gold is the **only** accent — used for active states, CTAs, and the hero glow. Never decorative elsewhere.
- Navy is the brand surface; sand is the app canvas; white is the card layer. Depth comes from this tonal stack + soft shadows.
- No color outside this table. Extend the table first.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| Display | 26px | 700 | 1.15 | Hero tagline (serif italic) |
| Wordmark | 20px | 700 | 1.2 | Hero "ENC Travel" (serif, gold) |
| Header title | 17px | 700 | 1.2 | App header per-tab title |
| Card title | 15px | 600 | 1.3 | Category tiles, favorite rows |
| Body | 14px | 400 | 1.55 | Contact text, empty-state copy |
| Small | 12px | 400 | 1.4 | Subtitles, URLs, captions |
| Micro | 10.5px | 600 | 1.2 | Tab bar labels |
| Overline | 11px | 600 | 1.3 | Section labels, uppercase, 0.08em |

### Font Stack
- UI: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif` — **system stack on purpose**: native shells must read as the platform's own UI (SF on iOS, Roboto on Android). This is the existing `app.css` stack, kept.
- Display: `Georgia, 'Times New Roman', serif` — hero wordmark + tagline only. Editorial-luxury counterpoint to the system UI, zero webfont dependency.

### Rules
- Body never below 12px; interactive labels never below 10.5px.
- Serif is reserved for the hero — never in body copy.

## 4. Spacing & Layout

### Base Unit — 4px

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Icon-to-label gaps |
| `--space-2` | 8px | Toolbar gaps, inline groups |
| `--space-3` | 12px | List gaps, URL bar padding |
| `--space-4` | 16px | Screen padding, card padding |
| `--space-5` | 20px | Card padding (comfortable) |
| `--space-6` | 24px | Section gaps |
| `--space-8` | 32px | Hero padding, empty-state padding |
| `--space-10` | 40px | Hero bottom padding |

### Shell (scroll ownership — layout-skill §2)
- `.app-shell`: `display: grid; grid-template-rows: auto minmax(0, 1fr) auto; height: 100dvh` — header / main / tab bar.
- `.app-main`: `min-height: 0; overflow: hidden` — the ONE scroll owner is each screen's own `.screen` (`overflow-y: auto`), except `.screen--voyages` which is a flex column (toolbar + iframe frame) with no page scroll.
- Voyages iframe frame: `flex: 1; min-height: 0` — bounded scroll shell contract.
- Breakpoints: `640px` — content screens cap at 720px centered; category grid goes 2→3 columns. Primary target 360–430px.

### Rules
- Tokenize intent (spacing steps, radii, shadows). Keep browser mechanics raw (`100dvh`, `minmax(0,1fr)`, `clamp()`).
- Touch targets ≥ 44px everywhere (tab items 56px, toolbar buttons 44px, buttons 48px).

## 5. Components

### TabBar
- **Structure**: `nav.tab-bar` > 4 × `button.tab-bar__item` (icon SVG + label).
- **States**: default muted; active gold icon + navy bold label; `:active` scale 0.97; haptic `ImpactStyle.Light` on switch.
- **Accessibility**: `role="tab"`, `aria-selected`, `aria-label` per tab.
- **Layout**: flex row, `min-height: 56px`, `padding-bottom: env(safe-area-inset-bottom)`.

### AppHeader
- **Structure**: `header.app-header` > `h1` title + `p` subtitle.
- **States**: static; per-tab title/subtitle from `TAB_META`.
- **Layout**: navy gradient, `padding-top: env(safe-area-inset-top) + 10px`.

### CategoryTile (Accueil)
- **Structure**: `button` > icon chip (navy circle, gold icon) + title + caption + chevron.
- **States**: default white card; `:active` scale 0.97; haptic light; navigates to Voyages with `params.path`.
- **Layout**: 2-col grid (3-col ≥ 640px), tile min-height 108px.

### VoyagesToolbar
- **Structure**: back, forward, URL bar (flex), refresh, favorite heart, external-open.
- **States**: back/forward disabled at history bounds; heart `is-active` gold when favorited (`aria-pressed`); all buttons 44×44.
- **Behavior**: URL bar shows `enc-travel.fr{path}` (last commanded path — cross-origin iframe URL is unreadable, documented debt).

### VoyagesFrame
- **Structure**: skeleton overlay + persistent `<iframe>` + error fallback.
- **States**: loading (skeleton, iframe `visibility: hidden`), ready, failed (fallback card with "Ouvrir dans le navigateur" + "Réessayer").
- **Behavior**: 8s load timeout → fallback; iframe element persists across tab switches (detached = paused, reattached = history preserved); lazy-created on first Voyages visit.

### FavoriteRow
- **Structure**: red swipe-background + white content card (title, URL, date) + hidden remove button.
- **States**: swipe left reveals remove (snap at −48px, remove at −72px); tap remove button removes; tap content opens (iframe if `enc-travel.fr`, else Browser); haptic medium on remove.
- **Layout**: full-width card list, `overflow: hidden` row.

### Buttons
- `btn--gold`: gold gradient pill, navy text, gold glow shadow.
- `btn--ghost`: transparent, navy border.
- Both: `min-height: 48px`, `:active` scale 0.97.

## 6. Motion & Interaction

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 120ms | `cubic-bezier(0.32, 0.72, 0, 1)` | Button press, tab switch |
| Standard | 240ms | same | Swipe snap, card reveal |
| Skeleton | 1.2s alternate | ease-in-out | Loading pulse (opacity only) |

### Rules
- Only `transform` and `opacity` animate. Skeleton pulses opacity (GPU-safe); swipe translates `transform`.
- Every interactive element has `:active` press feedback + haptic on native.
- `prefers-reduced-motion`: all animation/transition durations collapse to ~0.
- No decorative motion — every animation maps to a state change (loading, press, swipe, tab switch).

## 7. Depth & Surface

Strategy: **mixed — tonal stack + soft shadows**.

| Level | Value | Usage |
|-------|-------|-------|
| Subtle | `0 1px 2px rgba(11,31,58,0.06)` | Cards at rest |
| Default | `0 8px 24px rgba(11,31,58,0.12)` | Elevated cards |
| Prominent | `0 16px 40px rgba(11,31,58,0.18)` | Hero CTA glow, fallback card |

- Hero: navy 3-stop gradient + radial gold glow (`radial-gradient(120% 90% at 85% -10%, rgba(201,162,39,.35), transparent 55%)`) + 3px gold horizon hairline. This is the signature material — never flatten it.
- Cards: white on sand canvas, `--radius-lg` (20px), subtle shadow. No borders.

## 8. Accessibility Constraints & Accepted Debt

### Constraints
- WCAG 2.2 AA: body text ≥ 4.5:1 (muted `#6B7280` on white = 4.8:1 ✓; gold-dark `#A8861D` on white = 3.9:1 — used only for large/icon elements, ≥ 3:1 ✓).
- Visible `:active`/`:focus-visible` states on every interactive element; full touch reachability; `aria-label` on icon-only buttons; `aria-live` on URL bar.
- `prefers-reduced-motion` respected.
- Content stress: empty Favoris state, long URLs truncate with ellipsis, unbroken strings `overflow-wrap` safe, 375px single-column reflow with no horizontal scroll.

### Accepted Debt
| Item | Location | Why accepted | Owner / Exit |
|------|----------|--------------|--------------|
| In-iframe link clicks are not interceptable (cross-origin) | Voyages iframe | Browsers forbid reading/navigating a cross-origin iframe's document; external links clicked *inside* the site open per the site's own behavior | Our own UI links (tiles, favorites, contact, socials) all route through `openExternal`; in-iframe behavior is the site's responsibility |
| URL bar shows last commanded path, not live in-iframe URL | Voyages URL bar | Cross-origin iframe location is unreadable | Accept; URL bar is a section indicator, not a live address bar |
| Back/forward tracks commanded paths only | Voyages toolbar | Same cross-origin limitation | Accept; approximates in-iframe history |