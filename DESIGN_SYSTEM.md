# bdharva Design System

A reference for the visual language used on bdharva.com — extracted from `css/styles.sass`, `_layouts/`, and `_includes/`. Use this as a portable spec when applying the same look elsewhere.

The aesthetic is **quiet, editorial, and engineered**: warm off-black on near-white, a single mint accent, generous whitespace, mono-typed micro-labels, and small precise hover micro-interactions. No gradients except subtle photo overlays. No drop shadows except on lifted cards and modals.

---

## 1. Foundations

### 1.1 Color tokens

**Brand**
| Token | Light | Notes |
|---|---|---|
| `--accent` | `rgb(30, 200, 150)` | Mint/jade. The sole brand and CTA hue. Used for primary button fills, active underlines, hover highlights. |
| `--accent-hover` | `rgb(50, 220, 170)` | Lighter accent for dark-mode link hover and `.button-primary:hover`. |
| `--accent-deep` | `rgb(20, 170, 125)` | Darker accent for site links (about credits). |
| `--accent-text` | `#0a7355` (light) / `#5fe0b8` (dark) | Accessible mint ink for links, active labels, and two-word `.app-title span` (`5.84:1` AA light / `5.39:1` on tinted bg / `11.27:1` dark). |
| `--on-accent` | `rgba(4, 20, 15, 0.92)` | Dark ink on solid `--accent` CTA fills (`7.77:1` AAA on `--accent`, `9.35:1` on `--accent-hover`; replaces low-contrast white-on-mint). |
| `--accent-bg-soft` | `rgba(30, 200, 150, 0.06)` | Hairline tint for CTA cards, active menu items. |
| `--accent-bg-medium` | `rgba(30, 200, 150, 0.10)` | Hover state of CTA card, active `.app-bottom-pill` tab. |
| `--accent-border` | `rgba(30, 200, 150, 0.20)` | CTA outline. |

**Semantic status triad (strictly non-CTA)**
| Token | Light | Dark | Use |
|---|---|---|---|
| `--warn` / `--warn-bg` / `--warn-border` | `#8f5c08` · `rgba(200,150,44,.10/.30)` | `#eab349` · `rgba(234,179,73,.12/.32)` | Attention, pending approval, capacity warning (`5.67:1` AA on white / `5.20:1` on `--warn-bg`; never CTA buttons). |
| `--danger` / `--danger-bg` / `--danger-border` | `#ac4138` · `rgba(180,72,62,.09/.28)` | `#e2786e` · `rgba(226,120,110,.12/.32)` | Error, blocked, destructive confirmation cue. |
| `--info` / `--info-bg` / `--info-border` | `#28699f` · `rgba(45,111,168,.09/.26)` | `#6aa9e0` · `rgba(106,169,224,.12/.30)` | Neutral informational status cue. |

**Surfaces (Light)**
| Token | Value | Notes |
|---|---|---|
| `--bg` | `rgb(255, 255, 255)` | Page background. |
| `--bg-medium` | `rgb(244, 246, 247)` | `.section.medium` and app-icon backdrops. Cool gray-2. |
| `--bg-card` | `white` | Feature cards, app-cards, modals. |
| `--bg-overlay` | `rgba(255, 255, 255, 0.96)` | Nav and post-topbar background (with `backdrop-filter: blur(12px)` on post-topbar). |

**Surfaces (Dark)**
| Token | Value | Notes |
|---|---|---|
| `--bg` | `#141413` | Page. Warm near-black, not pure. |
| `--bg-medium` | `#1a1a18` | Section medium / living-col background. |
| `--bg-card` | `#1e1e1c` | Feature, app-card, modal, mobile menu. |
| `--bg-overlay` | `rgba(20, 20, 19, 0.96)` | Nav. |

**Ink — Light mode** (text always uses `rgba(0, 5, 10, α)` — a *cool, slightly blue* near-black, never pure black)
| Alpha | Use |
|---|---|
| `0.9` | h1–h4, primary text. |
| `0.85` | Section labels, app titles, feature titles, post-brand. |
| `0.8` | Filter button active, hp-stat number, post body h2/h3. |
| `0.75` | About body. |
| `0.7` | Body paragraphs in posts and about. |
| `0.65` | Post body, code text. |
| `0.6` | Hero bio, hp-intro. |
| `0.55` | Tertiary copy, blockquotes, modal body. |
| `0.5` | Section meta, about-label, post-tagline. |
| `0.45` | Nav links (inactive), trait text, menu items. |
| `0.4` | Feature description, label text, post-nav-label, app-desc. |
| `0.35` | Footer social, gallery-back, thinking-desc. |
| `0.3` | Mono labels, dates, tags, post-date. |
| `0.25` | Footer copyright, post-footer span, hp-stat label. |
| `0.20` | Trait icons, external badges. |
| `0.10` | Hairline dividers. |
| `0.08` | Borders (nav, hr, card edges). |
| `0.06` | Borders (feature cards, thinking-item rows). |
| `0.05` | Code background, gallery thumb borders. |
| `0.04` | Connect button background, table hover. |
| `0.03` | Hover background, post body code. |
| `0.02` | Even-row table stripes. |

**Ink — Dark mode** (always `rgba(255, 255, 255, α)`)
| Alpha | Use |
|---|---|
| `0.9` | Hero greeting, hover link. |
| `0.85` | Headings, primary titles. |
| `0.75` | Post body h2/h3. |
| `0.7` | Connect CTA. |
| `0.6` | Body text, post-nav-title, link default. |
| `0.55` | Body copy, code. |
| `0.50` | Footer logo, mono mid. |
| `0.45` | Hero bio, modal body, about-label. |
| `0.40` | Feature description, dark trait text. |
| `0.35` | Nav links inactive, app-desc. |
| `0.30` | Tertiary copy, app-icon glyphs. |
| `0.25` | Mono labels, dates. |
| `0.20` | Trait icons, footer copyright. |
| `0.10` | Blockquote border. |
| `0.06` | All borders, dividers, card edges. |
| `0.05` | Code background. |
| `0.04` | Connect CTA background, hover background. |
| `0.02` | Even-row table stripes. |

> **Rule:** never use pure `#000` or `#fff` for text. Always step down through these alpha ladders so the eye reads structure as a tonal hierarchy, not a binary.

### 1.2 Typography

**Families**
- **Sans** — `'DM Sans', sans-serif`. Used for everything except mono labels. Loaded with full optical-size axis (`9..40`) and weight axis (`100..1000`).
- **Mono** — `'JetBrains Mono', monospace`. Used *only* for: mono labels, dates, stat labels, tags, code, and `.thinking-date`. Mono is the system's "engineering signature" — small, uppercase or low-case, used as connective tissue between rich content blocks.

**Weights**
- `400` body
- `500` UI labels, buttons, navigation, mono labels
- `600` headings, titles, brand, CTAs

**Type scale**
| Token | Size | Where |
|---|---|---|
| Display H1 | `2.625rem` (42px) | Default `h1`. Drops to `2rem` ≤960px, `1.5rem` ≤690px. |
| H2 | `1.5rem` (24px) | Default `h2`. Drops to `1.25rem` ≤690px. |
| H3 | `1.25rem` (20px) | |
| H4 | `1.125rem` (18px) | |
| Body | `1rem` (16px) | `p`, `li`, line-height `150%`. |
| Small | `0.875rem` (14px) | Code, table cells, descriptions. |
| Hero greeting | `1.5rem` / `600` | `.home-hero-greeting`. Drops to `1.25rem` ≤690px. |
| Hero bio | `1rem` / `400` / `1.65` lh | `.home-hero-bio`. |
| Page H1 (post/about/gallery) | `22–28px` / `600` / `-0.5px` | Pages don't reuse the display H1; they use a tighter editorial size. |
| Section label | `16px` / `500` | `.section-bar .section-label`. |
| Feature title | `17px` / `600` / `-0.2px` | `.feature .text .title`. |
| Card title | `15px` / `500–600` / `-0.2px` | `.thinking-title`, `.post-nav-title`. |
| App card title | `13px` / `600` / `-0.2px` | `.app-title`. |
| Nav link | `13px` / `500` / `-0.2px` | `nav .right a`. |
| Mono label | `11px` / `500` / `0.3px` | Dates, tags, stat labels. Often `text-transform: uppercase`. |
| Mono micro | `9–10px` / `500` / `0.5px` | `.hp-stat-label`, `.living-stat-label`. Always uppercase. |
| Trait label | `0.75rem` (12px) / `500` mono | `.home-hero-traits .trait span`. |

**Letter-spacing rules**
- Headings & titles: `-0.2px` to `-0.5px` (tighter the larger).
- Body sans: default (0).
- Mono labels: `+0.3px` to `+0.5px`.
- Logo / `.left a` in nav: `-0.5px`.

**Line-height**
- Body paragraphs: `150%` global, `1.65` for hero/about/post body.
- Headings: `1.25` (post-header h1), default for others.
- Tight UI: `1.5` (feature description).

**Text alignment**
- Default `p, li`: `text-align: justify` (global rule, but most page contexts override to `left`).
- Posts, about, hero bio: explicitly `left` or `center`.
- Hero blocks: `center`.

### 1.3 Spacing

The system uses a mix of **rems for type-relative spacing** and **px for layout grids**. There is no strict 4/8 grid — spacing is editorial, but these values appear repeatedly:

**Rem rhythm (in body flow)**
`0.25rem · 0.5rem · 0.75rem · 1rem · 1.25rem · 1.5rem · 1.75rem · 2rem · 2.5rem · 3rem · 5rem`

**Pixel rhythm (for layout)**
`4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 24 · 28 · 32 · 40 · 48 · 52 · 64 · 84 · 96`

**Page-edge gutter (canonical)**
| Breakpoint | Gutter |
|---|---|
| Desktop | `52px` |
| ≤960px (tablet) | `2rem` (32px) |
| ≤690px (mobile) | `1.5rem` (24px) |

This `52px` value is the most distinctive measurement in the system — nav, footer, section content, gallery, living, shots, hp-header all use it.

**Section vertical rhythm**
- `.content` default: `padding: 96px` (vertical) on `800px` max-width.
- `.content.max`: `padding: 84px 52px`.
- Hero sections: `padding: 5rem 2rem` (home), `padding: 64px 52px 56px` (about hero).
- Post header: `72px 0 36px`.
- Post body: `40px 0 64px`.

### 1.4 Layout / breakpoints

| Breakpoint | Trigger |
|---|---|
| `1130px` | Side-by-side image-holder shrinks. |
| `960px` | Split-section stacks; nav padding shrinks; H1 shrinks. |
| `880px` | Nav links collapse to mobile menu; callouts/features stack; living-three stacks. |
| `768px` | Thinking page tightens; hp-header stacks. |
| `690px` | Mobile gutter; type sizes drop a step; footer stacks; gallery → 2-col grid; thinking-item compresses. |
| `600px` | Split-left features → single column. |

**Container max-widths**
| Width | Use |
|---|---|
| `680px` | Post body (with `+4rem` padding it becomes `calc(680px + 4rem)`). |
| `680px` | About inner. |
| `800px` | Default `.section .content`. |
| `960px` | Thinking page, gallery page. |
| `1200px` | `.content.full`, `.connect`. |
| none | `.content.max` (full-bleed with 52px gutter). |

**Grid patterns**
- **Feature grid** — `repeat(auto-fill, minmax(340px, 1fr))`, gap `16px`.
- **Split-left features** — `1fr 1fr` desktop, `1fr` ≤600px.
- **Split section** — `flex 2 / flex 1` with `48px` padding either side of a `1px` divider; stacks at 960px.
- **Living three** — `repeat(3, 1fr)` with `20px` gap; stacks at 960px.
- **Living banner** — `repeat(4, 1fr)`; → 2 cols ≤690px.
- **Gallery grid** — `repeat(auto-fill, minmax(200px, 1fr))`, gap `8px`; → 2 cols ≤690px.
- **Shots grid** — `repeat(auto-fill, minmax(260px, 1fr))`, gap `12px`; → 2 cols ≤690px.
- **Thinking item** — `60px 1fr 1.2fr auto`, gap `16px`; → `auto 1fr auto` ≤690px.
- **Footer / post-footer / post-nav** — `1fr auto 1fr` 3-col grid; stacks ≤690px.

### 1.5 Radius

A small, tight scale. The system never uses pill-rounding except on the accent CTA pill and circular avatars/badges.

| Token | Value | Use |
|---|---|---|
| `xs` | `3px` | Stripe row badges, table tints. |
| `sm` | `4px` | Image inline default (`0.25em`), gallery items. |
| `md` | `6px` | Feature cards, post-body code blocks, gallery toggle, filter buttons, shots. |
| `lg` | `8px` | Section content images, app-icon, post body images, slideshow buttons. |
| `xl` | `10px` | Shot modal, gallery thumb, CTA icon. |
| `2xl` | `12px` | Polaroids, living-col, mobile menu. |
| `3xl` | `14px` | App-card. |
| `pill` | `24px` | Nav `.cta` (`height/2`). |
| `full` | `50%` | Headshot, accent badge, avatar. |

### 1.6 Borders

- All borders are **1px solid** with the alpha-token color.
- Light: `rgba(0, 5, 10, 0.06)` for cards/dividers, `0.08` for nav/hr/section dividers, `0.10` for hr.
- Dark: `rgba(255, 255, 255, 0.06)` (almost universal).
- Hover often steps borders up by one alpha step (`0.06 → 0.12`).

### 1.7 Shadows

A short, intentional set:

| Token | Value | Use |
|---|---|---|
| `shadow-avatar` | `0 2px 12px rgba(0, 0, 0, 0.08)` | Headshots, polaroids. |
| `shadow-card-hover` | `0 2px 16px rgba(0, 0, 0, 0.06)` | Feature card on hover (light); `0.20` (dark). |
| `shadow-app-hover` | `0 1px 8px rgba(0, 0, 0, 0.04)` | App-card hover. |
| `shadow-modal` | `0 12px 48px rgba(0, 0, 0, 0.20)` | Shot modal. |
| `shadow-popover` | `0 8px 32px rgba(0,5,10,0.08), 0 2px 8px rgba(0,5,10,0.04)` | Mobile menu (dual-layer). |
| `shadow-polaroid` | `0 0 8px rgba(0, 0, 0, 0.30)` | Polaroid, profile image. |

> Dark mode increases shadow alpha to `0.2–0.3`.

### 1.8 Motion

**Durations**
- `0.15s` — small color/background swaps (filter buttons, gallery toggles).
- `0.2s` — default UI transition (links, nav, hover color, CTA).
- `0.25s` — modal fade, mobile menu transform.
- `0.3s` — feature card box-shadow / transform.
- `0.4–0.7s` — image scale on hover (`scale(1.04)` zoom).

**Easings**
- `ease` — default for color/opacity.
- `cubic-bezier(0.22, 1, 0.36, 1)` — the system's signature easing. Used for any *transform* (scale, translate, modal pop, mobile menu spring). It is "easeOutQuint"-like — fast launch, soft landing.

**Hover micro-interactions** (be precise — these are signature)
- Feature card: `transform: translateY(-2px)` + box-shadow + child `.image` `transform: scale(1.03)`.
- Thinking item: `transform: translateX(8px)` + title turns accent.
- Gallery image: `transform: scale(1.04)` (0.4s signature ease).
- Shot/living-banner image: `transform: scale(1.04)` with longer duration (0.5–0.7s).
- Section link / app card: title color → accent.
- App card: icon background `rgb(244,246,247) → rgba(30,200,150,0.1)`, glyph color → accent.
- Mobile menu open: scale `0.92 → 1`, translateY `-8 → 0`, items stagger every `30ms`.

**Scroll behaviors (JS)**
- Nav and `.post-topbar` get class `.tucked` (top: -60px) on scroll-down, slide back on scroll-up. Transition `top 0.2s ease`.
- Apps carousel: `requestAnimationFrame` loop, `0.5px/frame`, infinite by cloning children. Pauses on `mouseenter`.
- Hero `.is-visible` class on load (room for bg-zoom intro).
- `IntersectionObserver` keeps autoplay videos paused off-screen.

**Reduced motion**
```sass
@media (prefers-reduced-motion: reduce)
  .mobile-menu, .mobile-menu a
    transition-duration: 0.01ms !important
    transition-delay: 0ms !important
```
Apply this pattern to any spring/stagger animation you add.

---

## 2. Components

### 2.1 Navigation

**Top nav** — fixed, full-bleed white-overlay strip with hairline bottom border.
```
┌──────────────────────────────────────────────────────────┐
│ [logo] bdharva                About Making Thinking [◐] │
└──────────────────────────────────────────────────────────┘
```
- Container: `position: fixed; top: 0; width: 100%; z-index: 100;`
- Background: `rgba(255, 255, 255, 0.96)` (no blur on top nav, blur reserved for `.post-topbar`).
- Inner padding: `16px 52px 14px`.
- Left logo: 28px image + name, gap `10px`, font `19px / 400 / -0.5px`, color `0.9` ink.
- Right links: `13px / 500 / -0.2px`, color `0.45` ink, active/hover `0.9`. Gap `24px`.
- Behavior: tucks via `.tucked { top: -60px }`.

**Dark toggle** — a half-filled circle icon (`15px`, single SVG mask in `currentColor` so there is no hairline seam on Retina phone screens) in a `34×34px` hit area (`44×44px` on phones), `--text-muted`, `--text` with `--hover-bg` on hover. Labelled "Dark mode"; works with both `<label class="switch"><input>` and `<button class="switch">`.

**Mobile menu** — popover positioned `top: 56px; right: 52px; width: 200px`. Spring open with stagger (`30ms` per item). Each row: lucide icon + label, 13px/500 text, accent active state with `rgba(30,200,150,0.06)` bg.

### 2.2 Footer
3-column grid (`1fr auto 1fr`). Left: small logo + name (18px image, 13px/600). Center: copyright span (12px, 0.25 ink). Right: social text links (12px/500, 0.35 ink, hover 0.7). Hairline top border. Stacks centered ≤690px.

### 2.3 Home hero
```sass
.home-hero-layout
  display: flex
  flex-direction: column
  align-items: center
  text-align: center
  max-width: 680px
  margin: 0 auto
  padding: 5rem 2rem
```
- 120px circular headshot with `shadow-avatar`.
- Greeting `1.5rem / 600 / 1.3 / -0.3px`.
- Bio paragraph `1rem / 400 / 1.65`, `0.65` ink, centered.
- Trait row (`flex-wrap`, gap `0.5rem 1.25rem`): each trait = 14px lucide icon (`0.25` ink) + mono `0.75rem / 500` label (`0.45` ink).

### 2.4 Apps carousel
Full-bleed strip with hairline top/bottom borders, infinite horizontal scroll. Header label is `<i data-lucide> + section-label` text.
- Card: `display: flex; gap: 12px; padding: 8px 16px 8px 8px; border-radius: 14px; background: white; border: 1px solid rgba(0,5,10,0.06)`.
- Icon: 40×40, radius 8px, `bg-medium`. Hover → accent-tinted bg + accent glyph + accent title.
- External card variant: 10px lucide arrow badge `top: 6px; right: 6px`.
- JS clones children to fill `window.innerWidth * 3`, advances `0.5px/frame`, pauses on hover.

### 2.5 Section bar
A thin row above any list/grid:
```html
<div class="section-bar">
  <span class="section-label"><i data-lucide="hammer"></i> Selected Making</span>
  <a href="/making" class="section-link">View all <i data-lucide="arrow-right"></i></a>
</div>
```
- Label `16px / 500 / 0.85` ink with 16px lucide icon.
- Link `13px / 500 / 0.4` ink → `0.8` on hover. 13px arrow icon trailing.
- `margin-bottom: 28px`.

### 2.6 Feature card (the workhorse)
```
┌────────────────────┐
│   ▓▓▓▓▓▓▓▓▓▓▓▓▓▓   │  ← image-holder, min/max-height 200px
│   ▓▓▓ image ▓▓▓▓   │
├────────────────────┤
│ ⌐ ATOMS / BITS     │  ← .label  (mono 11px/500/0.5px, 0.4 ink)
│ Title goes here    │  ← .title  (17px/600/-0.2px, 0.9 ink)
│ Description copy.  │  ← .description (14px/400/0.5 ink, 1.5 lh)
└────────────────────┘
```
- Card: white bg, `1px solid rgba(0,5,10,0.06)`, radius `6px`, `overflow: hidden`.
- Text region padding: `24px 28px 28px`.
- Hover: `translateY(-2px)`, `shadow-card-hover`, child `.image` `scale(1.03)`. Transition: `box-shadow 0.3s ease, transform 0.3s ease`. Image transition: `transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)`.
- WIP variant: muted `rgba(0,0,0,0.02)` bg, no hover lift.

### 2.7 Thinking row
```html
<a class="thinking-item">
  <span class="thinking-date">Apr 2026</span>
  <span class="thinking-title">Title here</span>
  <span class="thinking-desc">Optional description</span>  <!-- 1.2fr column, hidden on mobile -->
  <span class="thinking-tag"><i data-lucide="lightbulb"></i>Spitballing</span>
</a>
```
- Grid: `60px 1fr 1.2fr auto` / gap `16px`.
- Top + bottom hairline borders (`first-child` gets a top border too).
- Date: mono 11px/500, `0.3` ink, uppercase.
- Title: 15px/500/-0.2px, `0.85` ink.
- Tag: mono 10px/500, 12px lucide icon.
- Hover: `translateX(8px)` + title → accent.

### 2.8 Split section
Used to render two columns of unequal weight (e.g. Selected Making 2/3 + Recent Thinking 1/3).
- `flex` row, `flex: 2` left, `flex: 1` right.
- Right column has `border-left: 1px solid rgba(0,5,10,0.08)` and `padding-left: 48px`. Left column has `padding-right: 48px`.
- Left features grid is forced to `1fr 1fr` inside the split (overrides `auto-fill`).
- ≤960px: stacks; right column gets `border-top` instead of `border-left`, `padding-top: 32px`.

### 2.9 CTA pill (accent)
```html
<a href="…" class="home-cta">
  <div class="home-cta-text">
    <span class="home-cta-main">Play My New Game</span>
    <span class="home-cta-sub">It's like if Risk, Catan, and Jackbox had a baby</span>
  </div>
  <i data-lucide="play" class="home-cta-ext"></i>
</a>
```
- Container: `padding: 14px 24px 14px 16px; gap: 16px; border-radius: 12px; background: --accent-bg-soft; border: 1px solid --accent-border;`
- Hover: bg → `--accent-bg-medium`, border alpha `0.20 → 0.35`, `translateY(-1px)`.
- Optional `.home-cta-icon`: `44×44`, radius 10px, solid accent bg, white 22px lucide glyph.
- Trailing `.home-cta-ext`: 14px lucide in 30px circular accent-tinted badge (`box-sizing: content-box`).

### 2.10 Stats block
Used in highpoints and living columns. Pattern:
```
| 12   | 23   | 8       |
| ↑    | △    | ⛰        |
| MTNS | DAYS | STATES  |
```
- Hp variant: vertical-divider columns (`border-left`), `padding: 16px 24px`. Number `22px / 600 / -0.5px / 0.8 ink`, mono label `9px / 500 / 0.5px uppercase / 0.3 ink`.
- Living variant: equal flex columns separated by `border-right`, `padding: 14px 8px`, number `18px / 600`. Same mono label.
- 16px lucide icon above number, `0.2` ink, stroke `1.5`.

### 2.11 Living column card
3-up card with: image hero (180px) → stats row → vertical list of items → "more" link.
- Container: `border: 1px solid 0.08; border-radius: 12px; overflow: hidden; flex column`.
- Hero text overlay: `linear-gradient(180deg, transparent, rgba(0,0,0,0.55))`, white 18px/600 title, white-60 12px sub.
- Item row: 40px thumb, 13px/500 title, 11px sub, hover bg `rgba(0,5,10,0.03)`.
- "more" footer: hairline top border, 13px/500, accent on hover.

### 2.12 Living banner (4-up image strip)
Edge-to-edge `repeat(4, 1fr)` image grid. Each cell:
- 180px image with `cubic-bezier(0.22, 1, 0.36, 1)` 0.7s `scale(1.04)` on hover.
- Bottom-aligned label band: `linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.5))`, mono 11px label + 13px lucide icon, `opacity: 0.75 → 1` on hover.

### 2.13 Gallery (photography / highpoints detail)
- **Header**: 120px square thumb (radius 10px) + title (22px/600/-0.5px) + meta row (mono 11px) + count (12px).
- **Toggle**: rounded `6px` 1px-bordered button group. Active = `0.85` ink bg, white glyph.
- **Grid**: `repeat(auto-fill, minmax(200px, 1fr))`, gap `8px`, `aspect-ratio: 4/3`, radius `4px`. Hover scale `1.04`.
- **Slideshow**: `min-height: 60vh`, `background: #0a0a0a`, radius `8px`. Prev/next: `44×44` semi-transparent white squares. Counter: mono 11px white-40 bottom-center. Fullscreen button top-right (`36×36`).

### 2.14 Shot grid + modal
- Grid: `repeat(auto-fill, minmax(260px, 1fr))`, gap `12px`, `aspect-ratio: 4/3`, radius `6px`.
- Hover overlay: `linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.6))`, opacity 0→1, white 13px/500 title bottom-left.
- **Modal**: `max-width: 720px`, white card with `shadow-modal`, fade-in `0.2s`. Image area `padding-bottom: 56%` (16:9). Body padded `24px 28px 28px`, h2 18px/600. Tag row uses `.shot-tag` (mono 10px, 1px border, radius 4px, 3px 8px padding). External link is mono-style 13px/500 with lucide icon.

### 2.15 Filter button row
Generic chip filters (used on Shots).
- `display: inline-flex`, font `12px / 500`, mono icon at 12px.
- Padding `6px 14px`, `1px solid 0.08` border, radius `6px`.
- Active = `0.85` ink bg, white text.

### 2.16 Tag chip (mono)
```sass
.shot-tag, .shot-modal-tags .shot-tag
  display: inline-flex
  gap: 4px
  font-family: 'JetBrains Mono'
  font-size: 10px
  font-weight: 500
  color: rgba(0, 5, 10, 0.4)
  border: 1px solid rgba(0, 5, 10, 0.08)
  border-radius: 4px
  padding: 3px 8px
  letter-spacing: 0.3px
```
A canonical "engineered" micro-label.

### 2.17 Post page
- Width: `max-width: calc(680px + 4rem); padding: 0 2rem`. Self-contained — no global `.scroll-content` width.
- **Topbar**: full-width within page, fixed, `backdrop-filter: blur(12px)`, brand on left + dark-toggle + menu on right. Tucks identically to nav.
- **Header**: `padding: 72px 0 36px`. Meta row (mono date + tag with 11px icon) above 28px/600 title (line-height 1.25, `-0.5px` tracking). Optional 16px tagline (0.5 ink) below.
- **Body**: `padding: 40px 0 64px`. p `0 0 1.25rem / 0.7 ink`, h2 `20px/600/-0.3px / 2.5rem 0 0.75rem`, h3 `16px/600/-0.2px`, h4 `14px/600`. Code mono `0.8125rem` with `rgba(0,5,10,0.04)` bg + 6px radius. Pre with hairline border + 6px radius + 1.25rem padding. Blockquote with 2px left border `rgba(0,5,10,0.1)` + 1.25rem left padding. Tables: mono uppercase thead, hover row tint.
- **Post-nav**: 3-col grid (`1fr auto 1fr`). Prev / "All posts" / Next. Labels are 12px/500, titles 15px/500. Stacks ≤690px with "All" reordered first.
- **Post-footer**: identical 3-col grid pattern as global footer.

### 2.18 About page
- **Hero**: bordered bottom, centered. 120px circular headshot, 24px/600 H1, 15px/1.7 lead paragraph (0.6 ink).
- **Body**: bordered sections separated by hairline `0.08` borders (no border on last). Each section padded `48px 0`.
- **Section label**: 13px/500, 0.5 ink, gap with 14px lucide icon. `margin-bottom: 20px`.
- **Section content**: 15px/1.75 paragraphs in 0.75 ink.
- **Credits block**: vertical list of category groups. Each group: h4 (13px/600/-0.2px, 0.85 ink, with 13px lucide icon at 0.35 ink) + ul of 13px/1.6 items in 0.5 ink, accent links.

### 2.19 Highpoints page
- **Header**: flex row, gap 40px, padded `40px 52px`, hairline bottom border. Left: intro paragraph (15px/1.7/0.6 ink). Right: stats block with vertical dividers.
- **Grid**: reuses feature grid via `.hp-grid .content.max { padding: 32px 52px 64px }`.

### 2.20 Connect (socials) page
- Container: `padding: 64px; max-width: 1200px`.
- **Logo lockup**: 32px image + 20px/600 name, hairline bottom border.
- **Cluster row**: flex-wrap, each cluster `flex: 1 1 0; min-width: 300px`, margin 24px.
- **Profile lockup**: 120×120 rounded square (`12px` radius) with shadow + name/handle/blurb/location stack.
- **Button row**: Stacked CTAs at `min-height: 64px`, `padding: 0 24px`, radius 12px, `1px solid 0.05` border. Icon block on left with vertical separator. Hover → accent text + accent-tinted background.

---

## 3. Iconography

- **Library**: Lucide (`https://unpkg.com/lucide@1.7.0`). FontAwesome kit also loaded for brand glyphs (`fa-brands`).
- **Default sizing**: `[data-lucide] { width: 18px; height: 18px; stroke-width: 1.5 }`. Component overrides commonly use `11–22px`.
- **Stroke-width**: `1.5` everywhere (not 2). Exceptions: `.tictactag` and `.feature .label` inline icons use `2`.
- **Color**: usually inherits from text alpha; explicit `0.2–0.35` ink for "decorative" glyphs (trait icons, hp-stat icons).
- **Margin**: global `margin: 0 4px 2px -2px` to optically baseline-align with sans text. Reset to `0` inside flex layouts.
- **Naming convention**: home, user, hammer, book-open, mountain-snow, lightbulb, wrench, route, camera, trees, trophy, flame, map, globe, layout-grid, arrow-right, external-link, play, x, menu, compass, cpu, pen-tool, pencil-ruler, box, binary, circle.

---

## 4. Tone, voice, and content rules

These aren't CSS but they are part of the design system and are visible on every page.

- **Section names**: single warm verbs/nouns — "Building / Thinking / Living / Making". Never "Projects", "Blog", "Portfolio".
- **Section labels** are paired with a lucide icon: `Selected Making`, `Recent Thinking`, `Interactives`.
- **Mono labels** are uppercase, terse, and act as filing-cabinet tabs ("MTNS", "DAYS", "STATES", "Apr 2026", "Spitballing").
- **Tags** for thinking posts: `Spitballing` (lightbulb), `Tinkering` (wrench), `Wandering` (route).
- **Tags** for making shots: `Atoms` (box), `Bits` (binary), `Pixels` (pencil-ruler).
- **Trait phrases** use parallel construction: "Hands of a craftsman / Eyes of an architect / Mind of an engineer / Heart of an artist".
- Copy is sentence-case. CTAs are imperative ("Play My New Game", "View all").

---

## 5. Reusable token export (CSS custom properties)

**These are live.** `_sass/_tokens.scss` defines every token below, plus the additions listed in §9, in both `/css/styles.css` and `/css/apps.css`. Apps hosted on the site load `/css/apps.css` instead of copying this block (see `APPS.md`). For projects outside the site, drop this in to recreate the system without Sass:

```css
:root {
  /* Brand */
  --accent: rgb(30, 200, 150);
  --accent-hover: rgb(50, 220, 170);
  --accent-deep: rgb(20, 170, 125);
  --accent-text: #0a7355;
  --on-accent: rgba(4, 20, 15, 0.92);
  --accent-bg-soft: rgba(30, 200, 150, 0.06);
  --accent-bg-medium: rgba(30, 200, 150, 0.10);
  --accent-border: rgba(30, 200, 150, 0.20);

  /* Semantic status triad (non-CTA only) */
  --warn: #8f5c08;
  --warn-bg: rgba(200, 150, 44, 0.10);
  --warn-border: rgba(200, 150, 44, 0.30);
  --danger: #ac4138;
  --danger-bg: rgba(180, 72, 62, 0.09);
  --danger-border: rgba(180, 72, 62, 0.28);
  --info: #28699f;
  --info-bg: rgba(45, 111, 168, 0.09);
  --info-border: rgba(45, 111, 168, 0.26);

  /* Surfaces — light */
  --bg: #ffffff;
  --bg-medium: rgb(244, 246, 247);
  --bg-card: #ffffff;
  --bg-overlay: rgba(255, 255, 255, 0.96);
  --scrim: rgba(0, 5, 10, 0.44);
  --media-backdrop: rgba(8, 8, 8, 0.97);
  --media-ink: rgba(255, 255, 255, 0.90);

  /* Ink — light (use as rgba(var(--ink) / α) via color-mix or hardcode) */
  --ink: 0 5 10;

  /* Border alphas */
  --border-control: rgba(0, 5, 10, 0.44);
  --border-strong: rgba(0, 5, 10, 0.10);
  --border: rgba(0, 5, 10, 0.08);
  --border-soft: rgba(0, 5, 10, 0.06);
  --border-faint: rgba(0, 5, 10, 0.04);
  --control-h: 34px;

  /* Type */
  --font-sans: 'DM Sans', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  --weight-body: 400;
  --weight-medium: 500;
  --weight-heading: 600;

  --fs-display: 2.625rem;
  --fs-h2: 1.5rem;
  --fs-h3: 1.25rem;
  --fs-h4: 1.125rem;
  --fs-body: 1rem;
  --fs-small: 0.875rem;
  --fs-mono: 0.6875rem; /* 11px */
  --fs-mono-xs: 0.5625rem; /* 9px */
  --tracking-tight: -0.5px;
  --tracking-snug: -0.3px;
  --tracking-ui: -0.2px;
  --tracking-mono: 0.3px;
  --tracking-mono-wide: 0.5px;

  /* Spacing — page edge gutter */
  --gutter: 52px;
  --gutter-tablet: 2rem;
  --gutter-mobile: 1.5rem;
  --gutter-app-phone: 16px;

  /* Radius */
  --radius-xs: 3px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 10px;
  --radius-2xl: 12px;
  --radius-3xl: 14px;

  /* Shadows */
  --shadow-avatar: 0 2px 12px rgba(0, 0, 0, 0.08);
  --shadow-card-hover: 0 2px 16px rgba(0, 0, 0, 0.06);
  --shadow-app-hover: 0 1px 8px rgba(0, 0, 0, 0.04);
  --shadow-modal: 0 12px 48px rgba(0, 0, 0, 0.20);
  --shadow-popover: 0 8px 32px rgba(0, 5, 10, 0.08), 0 2px 8px rgba(0, 5, 10, 0.04);
  --shadow-polaroid: 0 0 8px rgba(0, 0, 0, 0.30);

  /* Motion */
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --t-fast: 0.15s ease;
  --t-base: 0.2s ease;
  --t-card: 0.3s ease;
  --t-image: 0.6s var(--ease-spring);

  /* Layout */
  --max-post: 680px;
  --max-content: 800px;
  --max-page: 960px;
  --max-wide: 1200px;
  --nav-height: 52px;
}

html.dark {
  --accent-text: #5fe0b8;
  --warn: #eab349;
  --warn-bg: rgba(234, 179, 73, 0.12);
  --warn-border: rgba(234, 179, 73, 0.32);
  --danger: #e2786e;
  --danger-bg: rgba(226, 120, 110, 0.12);
  --danger-border: rgba(226, 120, 110, 0.32);
  --info: #6aa9e0;
  --info-bg: rgba(106, 169, 224, 0.12);
  --info-border: rgba(106, 169, 224, 0.30);
  --bg: #141413;
  --bg-medium: #1a1a18;
  --bg-card: #1e1e1c;
  --bg-overlay: rgba(20, 20, 19, 0.96);
  --scrim: rgba(0, 0, 0, 0.62);
  --ink: 255 255 255;
  --border-control: rgba(255, 255, 255, 0.38);
  --border-strong: rgba(255, 255, 255, 0.10);
  --border: rgba(255, 255, 255, 0.08);
  --border-soft: rgba(255, 255, 255, 0.06);
  --border-faint: rgba(255, 255, 255, 0.04);
  --shadow-card-hover: 0 2px 16px rgba(0, 0, 0, 0.20);
  --shadow-app-hover: 0 1px 8px rgba(0, 0, 0, 0.20);
  --shadow-modal: 0 12px 48px rgba(0, 0, 0, 0.40);
  --shadow-popover: 0 8px 32px rgba(0, 0, 0, 0.30), 0 2px 8px rgba(0, 0, 0, 0.20);
}
```

**Ink helper** (so you can write `color: var(--ink-65)`):
```css
:root {
  --ink-90: rgb(0 5 10 / 0.90);
  --ink-85: rgb(0 5 10 / 0.85);
  --ink-75: rgb(0 5 10 / 0.75);
  --ink-65: rgb(0 5 10 / 0.65);
  --ink-50: rgb(0 5 10 / 0.50);
  --ink-40: rgb(0 5 10 / 0.40);
  --ink-30: rgb(0 5 10 / 0.30);
  --ink-20: rgb(0 5 10 / 0.20);
}
html.dark {
  --ink-90: rgb(255 255 255 / 0.90);
  --ink-85: rgb(255 255 255 / 0.85);
  --ink-75: rgb(255 255 255 / 0.75);
  --ink-65: rgb(255 255 255 / 0.60);
  --ink-50: rgb(255 255 255 / 0.45);
  --ink-40: rgb(255 255 255 / 0.40);
  --ink-30: rgb(255 255 255 / 0.30);
  --ink-20: rgb(255 255 255 / 0.20);
}
```
> Note dark mode collapses the alpha ladder slightly — the eye needs less contrast on dark warm-black.

---

## 6. Pattern recipes

### 6.1 Editorial card
```html
<article class="feature">
  <div class="image-holder">
    <div class="image" style="background-image:url(…)"></div>
  </div>
  <div class="text">
    <div class="label"><i data-lucide="box"></i>Atoms / Bits</div>
    <div class="title">Workshop dust collector</div>
    <div class="description">Cyclone separator for the wood shop.</div>
  </div>
</article>
```

### 6.2 List row
```html
<a class="thinking-item">
  <span class="thinking-date">Apr 2026</span>
  <span class="thinking-title">A note on noticing</span>
  <span class="thinking-desc">On the small data of attention.</span>
  <span class="thinking-tag"><i data-lucide="lightbulb"></i>Spitballing</span>
</a>
```

### 6.3 Stat block
```html
<div class="hp-stats">
  <div class="hp-stat">
    <i data-lucide="mountain-snow" class="hp-stat-icon"></i>
    <div class="hp-stat-num">23</div>
    <div class="hp-stat-label">Summited</div>
  </div>
  …
</div>
```

### 6.4 CTA pill
```html
<a href="…" class="home-cta">
  <div class="home-cta-text">
    <span class="home-cta-main">Read the essay</span>
    <span class="home-cta-sub">Five minutes, one idea</span>
  </div>
  <i data-lucide="arrow-right" class="home-cta-ext"></i>
</a>
```

### 6.5 Page header (post style)
```html
<header class="post-header">
  <div class="post-meta">
    <span class="post-date">APR 2026</span>
    <span class="post-tag"><i data-lucide="lightbulb"></i>Spitballing</span>
  </div>
  <h1>Title in sentence case, tight tracking</h1>
  <p class="post-tagline">Optional dek explaining the idea in one line.</p>
</header>
<hr class="post-divider"/>
```

---

## 7. Anti-patterns (don't break the system)

- ❌ No additional brand/CTA accent colors. Mint is the sole brand & CTA hue; the restrained semantic triad (`--warn`, `--danger`, `--info`) is strictly for non-CTA status indicators.
- ❌ No white text on solid mint `--accent` fills — always use `--on-accent` (`rgba(4, 20, 15, 0.92)`), and use `--accent-text` for mint copy/links.
- ❌ No double-nested card borders or badge rash — place lists inside one flat `.app-group` separated by `1px` `.app-list-row` hairlines with boxless `.sdot` + mono meta instead of stacking bordered cards inside cards.
- ❌ No boxed `.segmented` bricks for primary navigation or multi-step flows — use borderless underlined `.app-nav` / `.app-subbar` / `.app-steps`, reserving `.segmented` strictly for compact 2–3-item inline view/unit toggles.
- ❌ No double-stacked phone headers — swap Brand → `< Back + Title` inside one `52px` `.app-header`.
- ❌ No drop shadows on body text or icons.
- ❌ No gradients except subtle photo-overlay darkening (`linear-gradient(180deg, transparent, rgba(0,0,0,0.5))`).
- ❌ No pure black `#000` or white `#fff` for text — use the alpha ladder.
- ❌ No rounded-pill **buttons** (except the site nav `.cta` and optional multi-destination phone `.app-bottom-pill`). Cards and buttons use `6–14px` radius. Non-CTA informational `.status-pill` capsules (`border-radius: 999px`) are allowed strictly as Tier-2 status cues and must never use solid mint CTA fill.
- ❌ No mono font for body copy, headings, or descriptions. Mono is reserved for labels, dates, tags, code.
- ❌ No center-aligned body paragraphs except in hero/about contexts.
- ❌ No emoji as iconography. Lucide only (FA only for brand glyphs).
- ❌ No `letter-spacing: 0` on display headings — always tighten by `-0.2 to -0.5px`.
- ❌ No animation easings other than `ease` (color/opacity) and `cubic-bezier(0.22, 1, 0.36, 1)` (transforms).

---

## 8. Quick visual signature checklist

If you can answer "yes" to all of these, you're rendering in the bdharva visual language:

- [ ] DM Sans 400/500/600, JetBrains Mono 500 only.
- [ ] Mint accent `rgb(30, 200, 150)` is the sole brand/CTA color (`--on-accent` dark ink on solid mint); `--warn`/`--danger`/`--info` used strictly for non-CTA status.
- [ ] All text uses `rgba(0, 5, 10, α)` (light) or `rgba(255, 255, 255, α)` (dark), never pure.
- [ ] 52px page-edge gutter on desktop (`32px` tablet, `16px` phone in apps).
- [ ] 6–14px corner radius on cards & buttons (`18px` top radius on phone `.app-sheet`; `999px` only on non-CTA `.status-pill` and optional `.app-bottom-pill`).
- [ ] Mono micro-labels (9–11px, +0.3–0.5px tracking, often UPPERCASE) flank rich content.
- [ ] Lucide icons at stroke-width 1.5.
- [ ] Hover transforms use `cubic-bezier(0.22, 1, 0.36, 1)` and are subtle (`scale(1.03–1.04)`, `translateY(-2px)`, `translateX(8px)`).
- [ ] Dividers are 1px hairlines at 6–10% ink alpha.
- [ ] Dark mode reads `#141413` page / `#1e1e1c` cards / `#1a1a18` muted, not pure black.

---

## 9. Apps layer

Interactives, personal tools, studios, and hubs (see `APPS.md`) share one more level of styles on top of the tokens: `_sass/_apps-layer.sass`, compiled into `/css/apps.css`. Every element and responsive composition is inspectable live in both themes at `/apps-kit/` (unlinked, `noindex`).

**Stack:** tokens (§5) → app layer → each app's own `app.css`. Apps never load `/css/styles.css`, because its page-level rules (body flex, heading sizes, justified paragraphs) would fight app layouts. The app layer has its own minimal base and touch ergonomics instead.

#### Choose the smallest pattern that fits

Use the [Apps Kit](/apps-kit/) as a working reference. Start with the action the person came to take. Keep the project identity in the header, the current object beside its tools and the most important decision within reach.

| Need | Shared pattern | Keep in the app |
|---|---|---|
| Move between destinations | Links in `.app-nav`, with `aria-current="page"` or `"location"` | Routing, history and deep links |
| Switch between mounted panels | `[data-app-tabs]` on `.app-nav` or `.app-sheet-tabs` | Loading remote content and preserving edits |
| Change how the same data looks | Two or three pressed buttons in `.segmented`, or one toggle in `.app-tools` | View state and filters |
| Show progress through a sequence | `.app-steps` with one `aria-current="step"` | Completion rules and prerequisites |
| Adjust a continuous value | `.app-range` with a named native input and readout | Precision, units, preview cost and history |
| Explain a missing result | `.app-empty` in the affected pane | Reason and useful recovery action |

House and Tulpa both pair the current object with tools. Ivy Studio and Short Stack both pair a slider with a physical measurement. Genealogy, Tulpa and Switchboard need to explain an empty pane. Share the structure across those uses. A book spread, game board, 3D gizmo or product palette stays specific to its project. Respect independent identities such as Powers & Proxies.

**Typography and spacing.** DM Sans carries the task. Use 18–20 px semibold for section headings, 14–16 px regular for instructions and 13–14 px medium for controls. Use JetBrains Mono at `--fs-mono` for short labels, dates and measured values. Keep a label close to its field, about 4–6 px. Leave 8–12 px between related controls and 20–32 px before a new group. A change in spacing or weight usually gives enough separation. Add a single hairline for a list of peers.

**Tools in a narrow pane.** Place `.app-nav`, `.app-context` and `.app-tools` inside `.app-toolbar`, in that order. At 36rem of available content width or less the context moves to a separate line. A `.tool-label` inside an icon button remains available to assistive technology. Add `.keep-label` to the most important one to keep it visible down to 20rem (staying legible on a 390 px phone and collapsing at 320 px). Use this only for recognizable icons. Give unfamiliar commands a visible name in a sheet. Keep the action count small enough to fit at 320 px. Leave one full word visible for each primary view.

**Icon construction.** Use the house Lucide-style paths on a 24-unit square, with 1.5-unit strokes, rounded caps and joins. Render the glyph at 18 px inside a 34 px desktop or 44 px touch control. Mark decorative SVGs `aria-hidden="true"` and name the button. Use the darker mint ink for keyboard focus on light surfaces. Pair selection with an underline, shape change or explicit text.

**Interaction and recovery.** A tab list uses `role="tablist"` and a name. Give every button `role="tab"`, a unique ID, `aria-controls` and `aria-selected`. Each `tabpanel` points back with `aria-labelledby`. Initially hide inactive panels and give inactive tabs `tabindex="-1"`. The optional script handles click, Left, Right, Home and End. Automatic activation is for instant local content. Keep native keyboard behavior inside fields.

Use `aria-describedby` to connect a field to a persistent `.field-hint`. On an invalid entry, keep the value, set `aria-invalid="true"`, explain the correction and focus the field. Reserve toasts for nonessential confirmation. State what changed beside a reachable Undo action. If there is nothing to display, explain why and give one useful way forward. A failed load needs a retry. A filter with no matches needs a way to clear it.

**App breakpoints** (marketing `styles.css` keeps its own `690px / 960px` editorial ladder untouched):

| Tier | Range | `--gutter` | Layout behavior |
|---|---|---|---|
| **Phone** | `≤739px` (`$bp-app-phone`) | `16px` (`--gutter-app-phone`) | Single-column stack (`.app-split` & `.app-split.is-media`); single 52px `.app-header` (brand swaps to `.app-header-back` on deep routes); `.app-sheet` docks at bottom (`max-height: 84dvh`, `18px` top radius, drag strip); 44px touch targets on primary header/form/dock controls. |
| **Tablet** | `740–1024px` (`$bp-app-tablet`) | `32px` (`--gutter-tablet`) | `.app-split` stays two-pane (master-detail, text/list/square pairs). `.app-split.is-media` (16:9 video / widescreen stage + rail) stacks top-to-bottom in **portrait** so widescreen frames never shrink into a tall narrow column, splitting side-by-side in **landscape**. |
| **Desktop** | `≥1025px` | `52px` | Full multi-pane desktop workspace; `.app-sheet` renders as a centered dialog. |

**Touch ergonomics**

- Phone layouts and coarse pointers get controls at least 44 px tall, including tablet toolbars. Allow for safe areas. Keep the subject visible when the keyboard opens.
- `@media (pointer: coarse)`: `input, select, textarea, .input, .select, .search input` enforce `font-size: max(16px, 1em)` so iOS Safari never auto-zooms on focus (pinch-zoom remains enabled; desktop density stays 13–14px).
- `overscroll-behavior: contain` on `.app-modal`, `.app-sheet`, `.app-sheet-body`, and `.app-panel`; `overscroll-behavior-x: contain` on horizontal rails (`.app-nav`, `.app-subbar`, `.app-steps`, `.app-sheet-tabs`, `.review-chips`, `.app-bottom-pill`).
- `@media (hover: none)`: `.hover-reveal` row actions stay at full opacity so touch devices never hide actions.

**App colors and type**

The `app-readable-ink` mixin in `_tokens.scss` adjusts body, muted, and caption ink only in the app layer. The editorial scale in §5 stays independent. Check composited text (≥4.5:1) and non-text control/indicator boundaries (`--border-control`, status dots, focus rings, active rules ≥3.0:1) on the page, inset pane and card in each theme with `node _checks/contrast.cjs _site` after building. Test a new surface before reusing a token on it.


| Token | Light → dark | Use |
|---|---|---|
| `--accent-text` | `#0a7355` → `#5fe0b8` | Accessible mint ink for links, active labels, `.app-title span` (`5.84:1` AA light / `11.27:1` dark) |
| `--on-accent` | `rgba(4, 20, 15, 0.92)` | High-contrast dark ink on solid `--accent` buttons (`7.77:1` AAA; `9.35:1` on `--accent-hover`) |
| `--warn` / `--warn-bg` / `--warn-border` | `#8f5c08` → `#eab349` | Restrained amber non-CTA status cue (`5.67:1` AA light / `5.20:1` on `--warn-bg`) |
| `--danger` / `--danger-bg` / `--danger-border` | `#ac4138` → `#e2786e` | Blocked or failed action on its own tint |
| `--info` / `--info-bg` / `--info-border` | `#28699f` → `#6aa9e0` | Informational message on its own tint |
| `--scrim` | `rgba(0, 5, 10, 0.44)` → `rgba(0, 0, 0, 0.62)` | Backdrop scrim for `.app-modal` and `.app-sheet` |
| `--media-backdrop` / `--media-ink` | `rgba(8, 8, 8, 0.97)` / `rgba(255,255,255,0.90)` | Theme-invariant dark viewport for video/photo/gallery stages |
| `--text` | ink 0.90 → 0.85 | Primary copy, titles |
| `--text-strong` | 0.85 → 0.85 | Selected states, emphasis |
| `--text-body` | 0.70 → 0.70 | Long-form paragraphs (modal/sheet body) |
| `--text-muted` | 0.63 → 0.58 | Secondary copy |
| `--text-caption` | 0.60 → 0.53 | Descriptions, field labels, eyebrows |
| `--text-faint` | 0.30 → 0.25 | Decoration only. Use `--text-caption` for metadata. |
| `--hover-bg` | ink 0.03 → white 0.04 | Hover fill |
| `--fill` | ink 0.05 → white 0.05 | Tag and chip fill |
| `--t-modal` | `0.25s ease` | Modal, sheet, and menu transitions |
| `--gutter` | `52px` → `32px` (≤1024px) → `16px` (≤739px in apps) | Universal aligned edge gutter |

**Canonical `.switch` theme toggle contract:**
- **Visual:** 15px SVG-mask half-filled circle in a borderless 34×34px hit area (44×44px on phones and coarse pointers), zero box or border at rest, subtle `--hover-bg` on hover. Never use sun/moon icons or legacy 36×18 sliding pills for 2-state dark/light toggles.
- **State:** `html.dark` root class + `localStorage['darkMode']` (`'true'` / `'false'`), with the inline `<head>` snippet preventing flash.
- **Two supported markup shapes** (identical visual, both wired via event delegation in `js/apps.js`):
  - HTML/Jekyll: `<label class="switch"><span>Dark mode</span><input type="checkbox" role="switch" data-theme-toggle><i></i></label>`
  - React/JS: `<button type="button" class="switch" data-theme-toggle aria-label="Dark mode" aria-pressed="false"></button>` (call `window.appSyncThemeToggles()` on late mount if needed)
- **Explicit exception:** Genuinely 3+ state display modes (e.g. Powers & Proxies `Dark / Light / TV`) are exempt from 2-state `.switch`.

**Elements**

| Element | Classes | Origin |
|---|---|---|
| Pane toolbar | `.app-toolbar`, `.app-context`, `.app-tools`, `.tool-label` | House, Tulpa |
| Range and output | `.app-range`, `input[type=range]`, `output` | Ivy Studio, Short Stack |
| Empty pane | `.app-empty` | Genealogy, Tulpa, Switchboard |
| App header | `.app-header`, `.app-logo`, `.app-title` (accent `<span>` second word), `.app-by`, `.app-header-actions`, `.app-header-back` (52px phone deep-route swap) | Bracket Buddy, Song Studio, Panels |
| Calm nav & steps | `.app-nav`, `.app-subbar` (borderless 2px-underlined horizontal scroll), `.app-steps` + `.app-step` (dot-prefixed mono rail) | Switchboard, Song Studio, PlaybookOS |
| Flat surfaces | `.app-group`, `.app-list-row` (`.app-row-body`, `.app-row-title`, `.app-row-sub`, `.app-row-meta`, `.app-row-actions`, `.hover-reveal`), `.calm-drawer` | Switchboard, Song Studio |
| 3-tier status grammar | Tier 1: `.sdot` (`-accent`/`-warn`/`-danger`/`-info`/`-muted`/`-offline`/`-working`) & `.badge`; Tier 2: non-CTA `.status-pill` (`.is-warn`/`.is-danger`/`.is-info`, `.status-pips`); Tier 3: `.status-line` hairline | Switchboard, PnP, Song Studio |
| Icon button | `.icon-button` (`aria-pressed` for toggles), `.icon` for SVG glyphs | Bar Crawler, Bracket Buddy |
| Buttons | `.button`, `.button-primary` (`--on-accent` dark ink), `.button-quiet` | Bar Crawler, 2026-12 audit |
| Segmented control | `.segmented` with `aria-pressed` buttons — strictly for compact 2–3-item inline view/unit toggles (`List \| Grid`, `Mi \| Min`), never primary nav | Bar Crawler, yarnball |
| Switch | `.switch` — dual-shape `<label>` or `<button>` rendering the canonical 15px SVG-mask half-filled circle | Site dark toggle, Tulpa |
| Fields | `.field`, `.label`, `.field-hint`, `.input`, `.select`, `.search` (16px floor on `pointer: coarse`) | Bracket Buddy, Bar Crawler |
| Labels & tags | `.eyebrow`, `.tag`, `.tag-accent`, `.badge` + `.badge-high`/`-medium`/`-low` | Bar Crawler, yarnball |
| Info modal & bottom sheet | `dialog.app-modal` (info footer modal); `dialog.app-sheet` (centered desktop modal → rounded-top phone bottom sheet with `.app-sheet-handle`, `.app-sheet-header`, `.app-sheet-tabs`, `.app-sheet-body`, `.app-sheet-footer`) | Bracket Buddy, Song Studio, Panels |
| Popover, toast | `.popover`, `.toast` (+ `window.appToast()`) | Bar Crawler |
| App shell & tablet splits | `.app-shell`, `.app-main`, `.app-panel`, `.app-section`, `.app-split` (2-pane `≥740px`), `.app-split.is-media` (stacks on portrait tablet, splits landscape/desktop) | Bar Crawler, yarnball, Song Studio, UAT |
| Phone screening & dock | `.review-deck`, `.review-progress` + `.review-progress-seg` (placed *below* header bar), `.review-stage` (`--media-backdrop`), `.review-cue` + `.review-chips`, `.app-dock` (fixed thumb-zone bar); optional `.app-bottom-pill` (strictly for 2–4 peer top-level destinations, never stacked above `.app-dock`) | Song Studio, PnP, Switchboard, UAT |
| Hub | `.hub`, `.hub-heading`, `.hub-gallery`, `.hub-card`, `.hub-preview` (light/dark image pair), `.hub-card-meta`, `.hub-card-note`, `.hub-footer` | yarnball |

#### Reviewing work across screen sizes

Place `.review-media` and `.review-inspector` together inside a `.review-deck > .app-split.is-media`. The media column holds the stage and thumbnail navigation. In the inspector, `.review-cue` scrolls and `.app-dock` stays reachable. At heights up to 540px, landscape screens at least 551px wide can keep both columns even in the phone tier. Let the question wrap. Put the decision ahead of optional notes and keep touch controls at least 44px tall.

- **Navigate independently.** A swipe, arrow or Next changes the current item only. Show position with an outline and `aria-current`, judgment with a mark and an accessible label. A note alone leaves the verdict open. Count explicit or rolled-up judgments consistently through summary and delivery.
- **Keep your place.** Resizing, rotating or changing theme preserves the selected item and draft. Key edits to the item and its parent project. Keep native text editing and keyboard activation intact. Undo names the last decision and returns to its subject without touching later notes.
- **Recover safely.** For real reviews, retain unsaved fields until acknowledged. Offer recovery after interruption and wait for every save before sending. Keep the recipient visible. A summary links back to each item and shows its note. The Apps Kit example is temporary and sends nothing.

Try a note, skip, rotation, changed verdict, Undo and summary jump. Repeat on a short landscape phone with the keyboard open. The app owns storage, delivery and the meaning of each verdict.

`/js/apps.js` wires the dual-shape theme switch (`[data-theme-toggle]` on both `<input>` and `<button>`, `'darkMode'` key + `themechange` event), modals/sheets (`[data-open-modal]` / `[data-open-sheet]`, `[data-close-modal]` / `[data-close-sheet]`, backdrop click), toasts (`window.appToast()`), and touch swipe gestures (`window.appBindSwipe(el, { onLeft, onRight })`).

**Promotion log** (newest first). When an element moves between levels, add a row.

| Date | Element | Move |
|---|---|---|
| 2026-12 | Responsive pane toolbar, measured range, empty pane, field hint, opt-in tabs | Promoted shared controls and keyboard behavior. App text and focus colors tested on three surfaces per theme. |
| 2026-12 | `--on-accent`, `--accent-text`, non-CTA semantic triad (`--warn`/`--danger`/`--info`), `--scrim`, `--media-backdrop`, `--gutter-app-phone` | Added to `_tokens.scss`; apps standardize on 16px phone gutter, AAA dark-on-mint CTA contrast, and touch-safe `pointer: coarse` / `hover: none` rules |
| 2026-12 | `.app-nav`, `.app-subbar`, `.app-steps`, `.app-group`, `.app-list-row`, `.calm-drawer`, 3-tier status (`.sdot`, `.status-pill`, `.status-line`) | Promoted to `_apps-layer.sass` from Switchboard, Song Studio, PlaybookOS & PnP; `.segmented` scoped to inline view/unit toggles; double-nested cards banned |
| 2026-12 | 3-tier app breakpoint ladder (`739 / 1024px`) & `.app-split` / `.app-split.is-media` | Promoted to `_tokens.scss` + `_apps-layer.sass`; portrait tablets keep text/list splits 2-pane while stacking 16:9 media splits full-width |
| 2026-12 | `.app-header-back`, adaptive `.app-sheet`, `.review-deck`, `.app-dock`, optional `.app-bottom-pill`, `window.appBindSwipe()` | Promoted to `_apps-layer.sass` + `js/apps.js` from Song Studio, Panels, PnP, Tulpa & UAT |
| 2026-12 | Dual-shape `.switch` (`<label>` + `<button>`) | Extended `_apps-layer.sass` + `js/apps.js` so React/JS `<button class="switch">` renders the identical 15px SVG-mask half-filled circle |
| 2026-10 | Everything above | Initial app layer, drawn from Bracket Buddy, NYC CFB Bar Crawler and yarnball |
