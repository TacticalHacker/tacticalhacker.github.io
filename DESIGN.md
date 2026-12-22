# Tactical Hacker: design handoff (design A, "Prompt")

This file describes the site as it is built in `index.html`, `css/styles.css` and `js/main.js`. It is a static page with no build step and no dependencies. Fonts come from Google Fonts and the YouTube player loads only when a video is clicked.

## Goal

Tactical Hacker is two engineers building in public. The page answers "who are you and what have you made", in this order of importance:

1. **Roshan and Nikhil.** The people come first: the hero is about them, not about a product.
2. **Apps** they built, with SquadFit as the shared flagship.
3. **Templates**: the production-ready setups behind those apps (Node/AWS, Java/Spring).
4. **Scribes**: where the writing lives (manga, stories, novels, posts), on its own site.
5. **YouTube**: on the channel since 2017.

The tone is **fun yet minimalistic**. The page has a warm off-white background, one dark ink colour and two accents. The fun comes from small developer jokes (the `>_` prompt, `whoami`, a terminal with a copy button, the server-tower logo with eyes), not from decoration. If a new element doesn't help one of the five goals above, leave it out.

## Page order

Everything is in one `.wrap` (max 1200px, 32px side padding, 20px on phones).

| # | Section | id | What's in it |
|---|---------|----|--------------|
| 0 | Header | none | Logo and wordmark "TACTICAL HACKER". Nav: About us, Apps, Templates, Scribes, YouTube, plus a dark **GitHub** button. At 860px and below the nav collapses behind a hamburger. |
| 1 | About us (hero) | `#about` | Eyebrow `>_ whoami`, H1 "We're Roshan and Nikhil.", a lead paragraph, two CTAs (coral "See what we built" → `#apps`, outline "Watch on YouTube"). Below that, two **person cards**: Roshan (coral accent) and Nikhil (mint accent). Each card has a photo, a mono `@handle`, name, a one-line bio, stack chips and links. |
| 1b | Last week on GitHub | none | A white card under the person cards, inside `#about`: eyebrow `>_ git log --since=1.week`, H2 "Last week on GitHub", the date range in mono, then 2 or 3 lines from `data/weekly.json`, each with a coral-text mono `*`, and a small mono note that Claude wrote them. Two columns on desktop, one on phones. Hidden when the file is missing or has no lines. |
| 2 | Apps | `#apps` | Eyebrow `01 / apps`. A wide **SquadFit feature card** (tag "by both of us", description, Open / Source links, screenshot slot). Then two wide cards side by side, LatentFader (Roshan) and FoodExploria (Nikhil), each with Visit and Source links. Then a Null Hop feature card (screenshot, APK download from the GitHub release, install notes, source). The download link names the version, so update it with each release. Then a Naka feature card with no screenshot (coral tag "by Roshan · Rust · early", description, Quick start / Source links). Then a list: roshansidequest.com and Image Reconstruction (Roshan, coral meta). A row with a live site links its title there and shows "Visit →"; Image Reconstruction also has a "Source →" link under it. Then a **Rebuilt classics** sub-section, set off by a top rule: eyebrow `>_ git commit --amend`, H3, a lead line, and a 2x2 grid of small white cards (one column on phones) for Alumni-Connect, NodeJS-BlockChain (Roshan, coral), Notes-By-Nerds and Automated-Traffic-Control (Nikhil, mint). Each card has the owner meta, a stone tag with the original and rebuild years (e.g. `2018 → 2026`), one line on what the rebuild changed, its activity strip and a Source link. The "More on GitHub" links close that sub-section. Every app with a source repo carries an **activity strip**: 5 monthly blocks in the owner's accent (charcoal for SquadFit), shaded by commit count, from `data/activity.json`. What earns a place on this list is in `README.md`. |
| 3 | Templates | `#templates` | Eyebrow `02 / templates`, H2 "The setups behind our apps", "All repos on GitHub →" link. Split layout: on the left a dark **terminal** showing `npx degit nikhil-amin/Template_JS my-app`, `npm install` with a Copy button. On the right, template rows: Template_JS (coral tag "Node · AWS") and Template_Java (mint "Java · Spring"). |
| 4 | Scribes | `#scribes` | Eyebrow `03 / scribes`, H2 "Where our writing lives". One feature card with no screenshot (stone tag for the formats, description, Read / Source links). It doesn't name individual works, so it doesn't go stale. |
| 5 | YouTube | `#youtube` | A **dark band** with rounded corners (charcoal background, alabaster text). Eyebrow `04 / youtube`, H2 "On YouTube since 2017", a large coral "Visit the channel" button. Two click-to-play videos: the latest stream (EA FC 26, Futties) and the most-watched video (AC Syndicate benchmark). |
| 6 | Footer | none | © year, links to Roshan and Nikhil, GitHub / YouTube / Logos and images (→ `brand.html`) / Back to top, and mono `>_ made in India`. |

Section rhythm: `.section` has 72px vertical padding and a 1px `--line` top border. The YouTube band breaks that rhythm on purpose: it is a dark card with 72px margin instead of a border.

## Logos and images page (`brand.html`)

A separate page, linked from the footer as "Logos and images", so the homepage stays focused on its five goals. It lists every file in `svg/`, `png/`, `social/` and `favicon/`, with a preview and a download link per format. Those folders stay at the repo root.

- Each preview sits on the background it was made for: `.on-light` (white), `.on-dark` (charcoal) or `.on-stone` (files with their own background).
- Clicking a preview opens a `<dialog>` viewer on the same background. Without JS, the link opens the file itself.
- The list is written by hand. When you add an image, add an `.asset` item to `brand.html`.
- The header and footer are copied from `index.html`. Change both files together.
- Both pages use `favicon/` for the tab and home screen icons, and `social/og-image-1200x630.png` for link previews. `og:image` needs a full URL, so update it if the domain changes.

## Brand tokens (`:root` in `css/styles.css`)

### Core

| Token | Hex | Role |
|-------|-----|------|
| `--bg` | `#FAF9F6` | **Alabaster.** Page background, light text on dark surfaces, and `theme-color`. |
| `--ink` | `#1C1917` | **Charcoal.** Body text, headings, dark button, terminal, YouTube band. |
| `--ink-2` | `#292524` | Secondary dark (copy button, video placeholder). |
| `--muted` | `#57534E` | Secondary text (leads, bios, card text). |
| `--line` | `#E7E5E4` | Card borders, section dividers. |
| `--line-2` | `#D6D3D1` | Dashed borders. Also the lead text colour on the dark band. |
| `--white` | `#FFFFFF` | Card surfaces sitting on alabaster. |
| `--stone-soft` | `#F5F5F4` | Neutral tag and screenshot placeholder. |

### Coral (primary accent, Roshan)

| Token | Hex | Use |
|-------|-----|-----|
| `--coral` | `#F97316` | Fills only: primary button, play button, logo tower, terminal `>_`, focus ring, card hover border. **Don't use it for text on light backgrounds** (2.66:1). |
| `--coral-text` | `#C2410C` | Coral **text** on light backgrounds: links, eyebrows, handles, card meta. 4.92:1 on alabaster, 5.18:1 on white. |
| `--coral-deep` | `#9A3412` | Link hover. Chip and tag text on `--coral-soft` (6.38:1). |
| `--coral-soft` | `#FFEDD5` | Chip and tag fill. Background behind Roshan's photo. |
| `--coral-light` | `#FB923C` | Defined but not referenced. The primary button hover hard-codes the same `#FB923C`. |

### Mint (secondary accent, Nikhil)

| Token | Hex | Use |
|-------|-----|-----|
| `--mint` | `#10B981` | Fills and dark backgrounds only: terminal `✓` line, terminal dot, logo LED. Not for text on light backgrounds (2.54:1 on white). |
| `--mint-text` | `#047857` | Mint **text** on light backgrounds: Nikhil's handle and links, mint card meta, `packages/`. 5.21:1 on alabaster. |
| `--mint-deep` | `#065F46` | Chip and tag text on `--mint-soft` (6.78:1). |
| `--mint-soft` | `#D1FAE5` | Chip and tag fill. Background behind Nikhil's photo. |

**Rule:** coral is Roshan, mint is Nikhil, and charcoal means both of them ("by both of us" tag, GitHub button). Keep that mapping when you add cards. Each accent has a fill shade and a text shade. Never set the bright shade as text on a light background.

Off-token hard-coded colours: `#000` (dark button hover), `#44403C` (stone tag text, packages text, copy-button border), `#A8A29E` (dim terminal text, video sub-captions on charcoal, 6.93:1). Turn them into tokens if they get reused.

### Shape

- `--radius: 16px` for cards. Person and feature cards use 20px, template rows 14px, buttons 10–14px, chips and tags 8px, the YouTube band 24px (18px on phones).
- Borders are 1px `--line`, or 1.5px for outline and dashed elements. No shadows anywhere.

## Links

Every external link (any `http(s)` URL) must open in a new tab: add `target="_blank" rel="noopener"`. Links within the site (`#anchors`, `brand.html`, local files) stay in the same tab.

## Fonts

Loaded in one Google Fonts request with `display=swap`:

| Token | Family | Weights | Used for |
|-------|--------|---------|----------|
| `--font-display` | Space Grotesk | 500, 700 | h1–h3, wordmark, card titles |
| `--font-body` | Inter | 400, 500, 600 | Body, nav, buttons |
| `--font-mono` | JetBrains Mono | 400, 600 | Eyebrows, handles, chips, tags, card meta, template names, terminal, footer sign-off |

Sizes: H1 is `clamp(44px, 7vw, 72px)` at line-height 1.02 and −0.02em tracking. Section H2 is `clamp(30px, 4vw, 40px)`. The lead is `clamp(17px, 2vw, 20px)`. Body text is 15–17px at line-height 1.5–1.6. Mono labels are 12–15px.

## Motifs

- **T+H server-tower logo** (`assets/logo.svg`, 50×32 in the header). A charcoal "T" and "H" run into a coral server tower. The tower has two white drive-bay slots, two charcoal "eyes" and a small mint LED in the corner. The tower doubles as the crossbar of the H. `assets/favicon.svg` is the same mark in alabaster and coral on a charcoal rounded square, without the slots and LED. Keep these colours in the logo: don't recolour it.
- **Coral `>_` prompt.** It shows up in the hero eyebrow (`>_ whoami`), every terminal line and the footer (`>_ made in India`). Section eyebrows follow the same mono, numbered style (`01 / apps`). The prompt is coral on dark backgrounds and `--coral-text` on light ones.
- **Card hover lift.** Linked cards (`a.card`) rise 2px (`translateY(-2px)`) and their border turns coral over 150ms ease. Non-link cards (the dashed "More on GitHub") don't lift. Hover never adds a shadow.
- **Terminal window.** A charcoal panel with three dots (coral, faint alabaster, mint), mono text at line-height 2, and a Copy button.
- **Dashed "coming soon" boxes.** "More on GitHub" and `packages/` use a 1.5px dashed `--line-2` border to show unfinished or overflow content without fake data.

## JS behaviour (`js/main.js`)

`main.js` is a plain IIFE with no dependencies, loaded with `defer`. Every feature checks for its element first, so the page works without JS: anchors, links and layout don't need it.

1. **Mobile menu.** `.nav-toggle` toggles `.is-open` on `#site-nav` and keeps `aria-expanded` in sync. Clicking any link inside the open menu closes it. The toggle only shows at ≤860px.
2. **Active nav link.** An `IntersectionObserver` with `rootMargin: -45% 0px -50% 0px` watches every section linked from the nav. When a section crosses the middle band of the viewport, its link gets `.is-active` (coral-text) and `aria-current="true"`. The observer is skipped when `IntersectionObserver` isn't available.
3. **Click-to-load YouTube.** Each `.video-player[data-video]` is a `<button>` showing the `hqdefault.jpg` thumbnail. On click it is replaced by a `youtube-nocookie.com` iframe with `autoplay=1&rel=0`. The iframe title comes from the button's `aria-label`. No YouTube JS or cookies load until the click.
4. **SquadFit screenshot fallback.** If `assets/squadfit.png` fails to load (or has already failed), the `<img>` is removed and the figure gets `.is-empty`. CSS then shows the `data-fallback` text ("SquadFit screenshot") on a stone background.
5. **Copy button.** Copies `data-copy` (`npx degit nikhil-amin/Template_JS my-app`) with `navigator.clipboard`, shows "Copied ✓" for 1.6s, then restores the label. If the Clipboard API isn't available it does nothing.
6. **Last week on GitHub.** Fetches `data/weekly.json` (no cache). If `lines` has at least one non-empty string, it fills the list (first 3, as plain text), writes the date range from `week_start` and `week_end` (e.g. "13–19 Dec 2026"), and removes `hidden` from `.weekly`. Any failure leaves the block hidden.
7. **Footer year.** `[data-year]` is set to the current year. The HTML falls back to 2026.

## Accessibility

What's in place:

- A skip link ("Skip to content" → `#about`), visible on focus.
- Landmarks: `header`, `nav aria-label="Main"`, `main`, `footer`. Headings run h1 → h2 (people and sections) → h3 (SquadFit).
- Focus: `:focus-visible` gives links and buttons a 3px coral outline with a 3px offset.
- The menu toggle is a real `<button>` with `aria-controls` and `aria-expanded`, and an `.sr-only` label "Menu".
- The current section is exposed with `aria-current` on its nav link.
- Videos are `<button>`s with a descriptive `aria-label`. The thumbnail, play icon and decorative SVGs have empty alt text or `aria-hidden`.
- Images: person photos have names as alt text, the header logo has `alt=""` because the link carries `aria-label="Tactical Hacker home"`, and image width/height are set to avoid layout shift.
- Stack chips are a `<ul aria-label="Stack">`.
- Contrast: all text pairs pass WCAG AA 4.5:1 (see the ratios in the token tables). Accent text always uses the `-text`/`-deep` shades.
- `prefers-reduced-motion`: turns off smooth scrolling and the card and thumbnail transitions.
- The layout is fluid down to phone width (`min()` grid minimums, wrapping flex rows, `overflow-x: auto` on the terminal `<pre>`).

Known gaps to fix later:

- The coral focus ring (`#F97316`) is 2.66:1 against alabaster, below the 3:1 non-text contrast guideline. Consider `--coral-text` for the ring on light backgrounds.
- `.terminal` has an `aria-label` but no role, so most screen readers ignore the label. Add `role="figure"` or a visually hidden caption.
- The Copy button gives no screen-reader feedback. Its text changes, but nothing announces it, and on browsers without the Clipboard API it silently does nothing.
- `aria-current="true"` would be more precise as `"location"` for in-page sections.

## Still to do

- [ ] **Real photos of Roshan and Nikhil.** The person cards use GitHub avatars for now (`https://github.com/<handle>.png?size=256`). Swap in real photos at 256×256 or larger, square, served from `assets/`.
- [ ] **SquadFit screenshot.** Add `assets/squadfit.png` (16:9; it's cropped with `object-fit: cover`). Until then the JS fallback shows the "SquadFit screenshot" placeholder.
- [ ] **Package names.** The `packages/` row in Templates says "Shared npm and Maven packages are on the way." Replace it with the real npm and Maven package names and links when they ship (see the `TODO` comment in `index.html`).
- [ ] **Templates are skeletons.** Both live under `nikhil-amin`. `Template_JS` has no SST setup yet (`infra/index.ts` only logs a line), so the terminal stops at `npm install`. Add run steps once the template supports them.

## Caching

GitHub Pages lets browsers cache CSS and JS for about 10 minutes, so a deploy can show new HTML with old styles. `index.html` and `brand.html` load `css/styles.css?v=…` and `js/main.js?v=…`: change that `v` value whenever you change either file.
