# Design: codertheory

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule. Chosen 2026-12-02 (Hallmark full redesign, new direction), replacing the "bench ledger" direction.

## System
- Genre: modern-minimal
- Shape of the first page: Marquee Hero (home), one centred column top to bottom: the line, the memoji row, the GitHub contribution graph (`ContributionGraph.vue`, the earlier home page's heatmap: 26 weeks, amber in four steps, a tip per day, its three figures beside it on one elevated card with the stamp and float; mocked in dev), the sentence, the one action (2026-12-02, by request); inner pages open with `.page-head`
- Theme: Console (by request), brand amber kept
- Axes: dark/grotesk-sans/chromatic-amber · posture: restrained
- Colourways: light = `paper` (`:root`), dark = `graphite` (`[data-theme="dark"]`), toggled as before (`useTheme`, localStorage `theme`)

## Tokens
`app/assets/css/tokens.css` is the source of truth. No colour or font literal anywhere else. The roles:
```css
:root {
  --color-paper / -2 / -3   ground and two steps (graphite: -3 is the deepest step)
  --color-ink / -2 / --color-muted   type; body copy in --color-muted, ledes in -2
  --color-rule / -2          hairlines; -2 marks a selected row or a trail's spine
  --color-accent             the bulb amber, a fill: the one primary button, the active nav rule
  --color-accent-text        amber that is read; --color-accent-soft a person's chip
  --color-cool / -soft       an instrument: dates, versions, domains, years
  --color-ok / -bad (+ -soft) diffs and status only
  --color-code-*             code blocks and the terminal, dark in both colourways
  --font-display: "Syne"; --font-body: "DM Sans"; --font-mono: "Space Mono" (all self-hosted)
  --radius-card: 10px; --radius-pill: 6px (controls); --radius-chip: 4px; --rule-hair: 1px; no shadows
}
```
Spacing `--space-3xs`…`--space-4xl` (2 4 8 12 16 24 40 64 96 144), type `--text-*`, `--dur-*`, `--ease-*` live in tokens.css. Every padding, margin and gap is a token.

## Meanings
- Amber is a person: Lucas, his status, the one primary action. Cool is a record: a date, a year, a version, a domain. Never swap them. The wordmark's `.dev` is not a record: it is grey (`--color-muted`), as on the live site (2026-12-02, by request).
- What a system wrote (dates, years, versions, domains) is set in the metadata tier (Space Mono) and marked by colour (`--color-cool`) and tabular figures.

## Type
- Changed 2026-12-02 (evening) at Lucas's request: **three tiers**, replacing Hack Nerd Font Mono everywhere (which had replaced Host Grotesk and Atkinson Hyperlegible Mono that morning). Self-hosted Latin subsets in `public/fonts/` (`syne-700-800`, `dm-sans-400-500`, `dm-sans-italic-400`, `space-mono-400`, `space-mono-700`), `@font-face` in tokens.css, `provider: 'none'` in nuxt.config. Never Inter, Roboto, Space Grotesk, Bricolage Grotesque, or `system-ui` for heads.
- **Display, Syne.** Hero `h1` and the wordmark: 800, line-height 0.95, tracking -0.035em, `clamp(2.5rem, 6vw, 5rem)` (`--text-marquee` on the home slogan). The header wordmark (the text beside the bulb mark) is all caps, Syne 800, tracking -0.04em. `h2`, `h3` and heading-like titles: 700, line-height 1.05, tracking -0.02em. Sentence case, `text-wrap: balance`, `overflow-wrap: break-word; min-width: 0`.
- **Body, DM Sans.** 400, 500 for emphasis (`strong`, `b`), `--text-body` 1.0625rem (17px), `--leading-body` 1.65, `p` and `li` held to `--measure` (65ch). Case studies, blog and legal prose use the body tokens. The 400 italic is loaded for `em` in prose.
- **Metadata, Space Mono.** Nav links, buttons, chips and tech-stack pills, dates and years, index numbers (`01 / 05`), labels, crumbs, captions, form labels: `--text-meta` 0.75rem, uppercase, `--tracking-meta` 0.06em, weight 400 (700 for a bold word inside a pill). `.meta` is the utility; `time` and `.measured` take it too. Email addresses and handles keep their own case. Code blocks use Space Mono at their own size and case. Space Mono never sets a paragraph.
- No eyebrows, no italic word inside a head, no middle-dot meta strings (one dot in a byline is fine), no arrows glued to link text.

## Surfaces
- Hairline panels: 1px `--color-rule`, `--color-paper-2` inside, 10px. Panels that sit together are one surface with 1px seams (`.panels`). One container level; never a bordered box inside a panel.
- No soft shadow, glow or texture (the button stamp is a hard offset, not a shadow). One exception (2026-12-02, Lucas asked for the terminal to float): the empty-state terminal and the home showcase add `--shadow-float`, a soft shadow on every side, over its 8px amber stamp. One exception (2026-12-02, Lucas asked for more life): the amber morning wash (`--color-wash`, `.shell::before` in shell.css), a single-hue gradient from the top of the window behind the header; full strength on home, fainter and shorter on inner pages. Static.
- Header (2026-12-02, by request): one sticky 72px row, the logo on the left, the page links in the middle, the theme toggle on the right; clear over the wash with a hairline under it at the top. Once the page scrolls the bar goes and a floating pill (paper, hairline, `--shadow-float`) fades in round the row at exactly the row's width (the container less a little room). The logo is one size in both forms (28px mark). Nothing moves or changes size: only the pill fades in. On phones the pill runs the width less 8px a side, and the open menu brings the full bar back.
- Bands, full bleed via `box-shadow` + `clip-path` (never `100vw`): `--color-paper-2` (dark: `--color-paper-3`) behind the home showcase with a hairline at both seams, `--color-accent-soft` behind the closing note. Two a page at most.
- Home sections (2026-12-02, by request): the hero is the whole first screen under the header (`100svh` minus `--header-h`), centred, with a nudging chevron cue down to `#featured`; the wash ends with it. The showcase is out of sight on load and arrives by the scroll reveal on its own tinted band; the timeline follows on the plain page. Short windows (under 940px, then 860px tall) close the hero's gaps so it still fits.
- Home hero gradient (2026-12-02, by request, after trying a corner wash and section glows): the whole first screen, from behind the header to the seam, sits on one full-bleed gradient (`.home .hero::before`): a 160deg run from warm amber high left through pale honey to paper, with a light bloom behind the headline and a honey glow low right. Light mode is a sunrise, dark mode a deep warm night. Tokens `--color-hero-*`. Over it, in dark mode only, sparse stars (`.hero-stars`, `--color-hero-star`, 2026-12-02 by request; hidden in light mode, where they did not read): three tiled layers of small dots drifting up (large tiles of unrelated sizes, 1130x790, 1370x1010 and 890x670, at 110s, 75s and 140s, dots jittered so no repeat shows), transform only, thinning toward the seam, still under reduced motion. The home page no longer carries the corner wash; inner pages keep theirs.

- Footer (2026-12-02, Lucas: columns made it too big): one row, the brand, the six links, then © 2026 at the right; wraps on phones.

## Controls
- Buttons as the old site had them (2026-12-02, Lucas: "more depth and character"). Primary (`.btn.btn--primary`): ink fill, paper text, on a hard amber stamp (`--stamp-rest` 0 6px 0 `--color-stamp`, no blur), lifting 2px to an 8px stamp on hover and pressing down to 2px; in dark mode an amber fill on a darker amber stamp. One a page. 8px radius (`--radius-btn`), 48px tall, weight 600.
- Secondary: `.btn` 1.5px `--color-rule-2` outline, lifts 2px with an amber border on hover; in dark mode an amber outline that fills amber on hover.
- Links: underlined in `--color-rule-2`, amber text on hover (`.arrow-link`, `.accent-link`).
- Chips carry state only (`.chip`, `.chip--cool`, `.tag-chip` for a person's choice). Inputs on `--color-paper-3`, 1px rule, 6px, 48px.
- Every control has hover, focus-visible (instant, `--color-focus`), active and disabled.

## Motion
Amended 2026-12-02 at Lucas's request ("more lively"): brisk, replacing Console's "still". All of it in `app/assets/css/motion.css`, tokens `--dur-*`, `--move-s` 8px, `--move-m` 16px, `--stagger` 70ms.
- Page transitions: View Transitions; the page fades out up 8px and in from 16px; the header holds still; a project's icon and title travel between its row and its page (`plugins/project-transition.ts`).
- Home first screen: name line, both headline lines, bio, then the featured panels rise in order, once (CSS only, visible without JS).
- Scroll reveals: rows and sections fade up once (`plugins/reveal.client.ts`); nothing is hidden until the script has shown what is already on screen. Timeline pins land on the spine after their entry.
- Hover and press: row arrows slide, buttons lift on hover and press into their stamp, the amber nav rule slides to the current page, the theme icon turns as it swaps.
- Featured showcase (`FeaturedShowcase.vue`, 2026-12-02): the panel sits on a 10px amber stamp; hovering or focusing a row crossfades the stage to that project (a screenshot, or its icon large on a washed tile when it has none), swaps the caption, draws an amber rail and opens the row's `tag` as a summary. A project with several screenshots steps through them every 3s (dots, each a button); the stage tilts up to 3deg toward a fine pointer; while nobody hovers or focuses inside and it is on screen, it advances every 6s with a progress line on the active row; up and down arrows move between rows. All of it off under reduced motion. The summary opening animates `grid-template-rows` 0fr to 1fr: the one place layout moves, by Lucas's request for an expanding summary.
- Career timeline (`CareerTimeline.vue`, 2026-12-02): the showcase's sibling, mirrored, on the plain page below the showcase's band. The roles sit on a spine on the left (the active pin amber), and the active role is set large on the right with its summary from `data/timeline.ts`. It uses the same stamp, float, progress line, 6s auto-advance, hover, focus and arrow keys, shared through `composables/useAutoCycle.ts`. The About link is an outline button in the section's head row.
- The amber hand-drawn underline under "Type" in the home headline (`ScribbleUnder`, back by request 2026-12-02) draws once, left to right, after its line rises in (a stroke-dashoffset draw, the one non-transform animation besides the showcase summary).
- "Type" in the slogan is roman like the rest of the heading (2026-12-02, evening: Syne has no italic, and Lucas chose to drop the italic rather than mix faces).
- Typed slogan (`HeroSlogan.vue`, 2026-12-02, by request): the headline types itself in once on load, 90ms a letter with a half-second pause after "Think first.", behind an amber caret with no width of its own; the underline draws as soon as "Type" is in. Letters only fade in, holding their places. The server sends the whole line (and an aria-label), so it reads without script; with script the letters wait hidden, showing themselves after 3s if the typing never starts. Reduced motion shows it whole at once.
- The "Looking for work" chip carries the old site's green status dot (`--color-ok`, back by request 2026-12-02) with a ring that pulses out every 2s, off under reduced motion. It is a real status, not decoration.
- The bulb logo loops as before (gears turn, halo dots pulse), off under reduced motion and `body.no-bulb-anim`.
- Only transform and opacity move. Under prefers-reduced-motion everything ends at once and reveals never hide.

## Empty states
- Kept: every empty state opens with `TerminalPanel` (a real command that comes back empty, then a waiting prompt), with no drawn window chrome (no traffic-light dots), then the real copy and actions.

## Exports
`app/assets/css/tokens.css` in this project.
