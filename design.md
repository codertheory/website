# Design: codertheory

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule. Chosen 2026-12-02 (Hallmark full redesign, new direction), replacing the "bench ledger" direction.

## System
- Genre: modern-minimal
- Shape of the first page: Marquee Hero (home), one centred column: the line, the memoji row, the bio and the one action. Changed 2026-12-04 (Lucas chose after the second critique): the GitHub contribution graph (`ContributionGraph.vue`, 26 weeks, amber in four steps, a tip per day, three figures beside it; mocked in dev) left the hero and sits below the showcase as a flat hairline panel. Inner pages open with `.page-head`.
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
  --font-display = --font-body = --font-outlier: "Hack Nerd Font Mono" (self-hosted)
  --font-prose: "IBM Plex Sans" (self-hosted; reading copy only)
  --radius-card: 10px; --radius-pill: 6px (controls); --radius-chip: 4px; --rule-hair: 1px; no shadows
}
```
Spacing `--space-3xs`…`--space-4xl` (2 4 8 12 16 24 40 64 96 144), type `--text-*`, `--dur-*`, `--ease-*` live in tokens.css. Every padding, margin and gap is a token.

## Meanings
- Amber is a person: Lucas, his status, the one primary action. Cool is a record: a date, a year, a version, a domain. Never swap them. Cool is a quiet slate, not a link blue (2026-12-04, Lucas: the old oklch 0.14-chroma blue read as links and clashed with the amber; now light oklch(48% 0.045 240), dark oklch(76% 0.04 235)). The wordmark's `.dev` is not a record: it is grey (`--color-muted`), as on the live site (2026-12-02, by request).
- Since 2026-12-02 the site is mono (Hack Nerd Font Mono) except reading copy, which is IBM Plex Sans. What a system wrote (dates, years, versions, domains) is still marked by colour (`--color-cool`) and tabular figures, not by face.

## Type
- Changed 2026-12-02 at Lucas's request: **Hack Nerd Font Mono everywhere** (headings, body, labels, buttons, data), replacing Host Grotesk and Atkinson Hyperlegible Mono. Self-hosted from `public/fonts/hack-nerd-mono-*.woff2` (400, 700, both italics, subset to Latin with no Nerd icon glyphs), `@font-face` in tokens.css, `provider: 'none'` in nuxt.config. Mono is the material now, so the "mono only for what a system wrote" rule no longer separates faces; dates, years and domains still take `--color-cool`.
- Kept 2026-12-02 (night): the Syne, DM Sans and Space Mono trio (#26) was reverted back to Hack at Lucas's request, after a friend said the site read as AI generated.
- Changed 2026-12-02 (night) at Lucas's request: **IBM Plex Sans for reading copy** (`--font-prose`): every `p`, list items in written content (`.prose`, `.project-writeup`, `.about-bio`, `.detail-features`), and `blockquote`. Hack stays on headings, the wordmark, nav, buttons, chips, labels, form fields, dates and code. Small grey label-like paragraphs (`.prow-meta`, `.prow-stack`, `.doc-updated`, `.doc-toc-title`, `.uses-meta`, `.contact-sent-h`) opt back into Hack. Self-hosted from `public/fonts/ibm-plex-sans-*.woff2` (400, 400 italic, 500, 600; Latin subset, OFL). The rule is in base.css under `:where()` so `.measured`, `time` and `code` keep the mono.
- Heads 700 (`--display-weight`), sentence case, tracking -0.02em at most (mono crowds when tightened further), line-height 1.04, `text-wrap: balance`, `overflow-wrap: break-word; min-width: 0`. Display sizes are smaller than Host Grotesk's because mono sets wide (marquee clamp(2.5rem, 5.6vw, 6rem)).
- Body 17px / 1.55. Labels, captions, table heads, chips: a step smaller, sentence case, untracked.
- No eyebrows, no tracked capitals, no italic word inside a head, no middle-dot meta strings (one dot in a byline is fine), no arrows glued to link text.

## Surfaces
- Hairline panels: 1px `--color-rule`, `--color-paper-2` inside, 10px. Panels that sit together are one surface with 1px seams (`.panels`). One container level; never a bordered box inside a panel.
- No soft shadow, glow or texture (the button stamp is a hard offset, not a shadow). One exception (2026-12-02, Lucas asked for the terminal to float): the home showcase adds `--shadow-float`, a soft shadow on every side, over its 10px amber stamp. Narrowed 2026-12-04 (Lucas chose after a critique that found a stamp on every panel): only the home showcase and the primary button keep the stamp and the float. The contribution graph card, the career timeline panel and the empty-state terminal are flat hairline panels (1px rule, `--color-paper-2`, no stamp, no float); the terminal keeps its code ground (`--color-code-bg`), which is what makes it a terminal. The career stage lost its radial glow too. One exception (2026-12-02, Lucas asked for more life): the amber morning wash (`--color-wash`, `.shell::before` in shell.css), a single-hue gradient from the top of the window behind the header; full strength on home, fainter and shorter on inner pages. Static.
- Header (2026-12-02, by request): one sticky 72px row, the logo on the left, the page links in the middle, the theme toggle on the right; clear over the wash with a hairline under it at the top. Once the page scrolls the bar goes and a floating pill (paper, hairline, `--shadow-float`) fades in round the row at exactly the row's width (the container less a little room). The logo is one size in both forms (28px mark). Nothing moves or changes size: only the pill fades in. On phones the pill runs the width less 8px a side, and the open menu brings the full bar back.
- Bands, full bleed via `box-shadow` + `clip-path` (never `100vw`): `--color-paper-2` (dark: `--color-paper-3`) behind the home showcase with a hairline at both seams, `--color-accent-soft` behind the closing note. Two a page at most.
- Home sections (2026-12-02, by request; see "Second critique" for the 2026-12-04 hero): the hero sat on the whole first screen (`100svh` minus `--header-h`) with a nudging chevron cue down to `#featured`; the showcase arrived by the scroll reveal on its own tinted band, out of sight on load. Changed 2026-12-04 (Lucas chose after a critique: no work on screen one): the hero is as tall as its content, no minimum height and no cue; the graph and the sentence with its action share one row from 64rem up; the showcase band starts right under it, so at 1440x900 the top of the stage and the first rows show on load. At 44rem and under the stack is too tall for that, so a row of the four app icons and names (links to their pages) sits in the hero after the name line, phones only. The timeline follows on the plain page.
- Home hero gradient (2026-12-02, by request, after trying a corner wash and section glows): the whole first screen, from behind the header to the seam, sits on one full-bleed gradient (`.home .hero::before`): a 160deg run from warm amber high left through pale honey to paper, with a light bloom behind the headline and a honey glow low right. Light mode is a sunrise, dark mode a deep warm night. Tokens `--color-hero-*`. The dark-mode drifting stars (`.hero-stars`, `--color-hero-star`, added 2026-12-02 by request) were removed 2026-12-04 (Lucas chose after a critique that found the effects too dense for his plain copy). The home page no longer carries the corner wash; inner pages keep theirs.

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
- Featured showcase (`FeaturedShowcase.vue`, 2026-12-02): The stage opens on Shiritori, not the top row, because it is the only project with real screenshots (2026-12-04, Lucas chose to keep it after the critique). the panel sits on a 10px amber stamp; hovering or focusing a row crossfades the stage to that project (a screenshot, or, when it has none, that project's `why` from its frontmatter in Plex Sans on the plain stage, with the *emphasis* markers rendered as in `projects/[slug].vue`; changed 2026-12-04, Lucas chose after a critique, replacing the large icon on a washed tile, which also put a bordered box inside a panel), swaps the caption, draws an amber rail and opens the row's `tag` as a summary. A project with several screenshots steps through them every 3s (dots, each a button); the stage tilts up to 3deg toward a fine pointer; while nobody hovers or focuses inside and it is on screen, it advances every 6s with a progress line on the active row, but only after the visitor has first hovered, focused or used the arrows in that panel (2026-12-04, Lucas chose after a critique: nothing advances on load); up and down arrows move between rows. All of it off under reduced motion. The summary opening animates `grid-template-rows` 0fr to 1fr: the one place layout moves, by Lucas's request for an expanding summary.
- Career timeline (`CareerTimeline.vue`, 2026-12-02): the showcase's sibling, mirrored, on the plain page below the showcase's band. The roles sit on a spine on the left (the active pin amber), and the active role is set large on the right with its summary from `data/timeline.ts`. It shares the progress line, 6s auto-advance (after the first interaction only, 2026-12-04), hover, focus and arrow keys through `composables/useAutoCycle.ts`; since 2026-12-04 it is a flat hairline panel with no stamp, float or glow. The About link is an outline button in the section's head row.
- The amber hand-drawn underline under "Type" in the home headline (`ScribbleUnder`, back by request 2026-12-02) draws once, left to right, after its line rises in (a stroke-dashoffset draw, the one non-transform animation besides the showcase summary).
- "Type" in the slogan is italic (2026-12-02, by Lucas's request; it waives the Hallmark floor rule against one italic word in a roman heading). Hack Nerd Font Mono's own bold italic, self-hosted.
- Typed slogan (`HeroSlogan.vue`, 2026-12-02, by request): the headline types itself in once on load, 90ms a letter with a half-second pause after "Think first.", behind an amber caret with no width of its own; the underline draws as soon as "Type" is in. Letters only fade in, holding their places. The server sends the whole line (and an aria-label), so it reads without script; with script the letters wait hidden, showing themselves after 3s if the typing never starts. Reduced motion shows it whole at once.
- The "Looking for work" chip carries the old site's green status dot (`--color-ok`, back by request 2026-12-02) with a ring that pulses out every 2s, off under reduced motion. It is a real status, not decoration.
- The bulb logo loops as before (gears turn, halo dots pulse), off under reduced motion and `body.no-bulb-anim`.
- Only transform and opacity move. Under prefers-reduced-motion everything ends at once and reveals never hide.

## Empty states
- Changed 2026-12-04 (Lucas chose after a critique): the terminal is flat, with no stamp or float.
- Kept: every empty state opens with `TerminalPanel` (a real command that comes back empty, then a waiting prompt), with no drawn window chrome (no traffic-light dots), then the real copy and actions.

## Exports
`app/assets/css/tokens.css` in this project.

## Index and inner pages (2026-12-04, Lucas chose after a critique)
- `/projects`: the platform filter chips show only from 8 projects up (derived from the data, `MIN_PROJECTS_FOR_FILTERS`); below that the row is just the count, and a stale `?platform=` in the URL means All. The H1 is set at `--text-section` with a 32ch measure so it sits in two lines at desktop (same words).
- Project writeup prose is held to 48ch (about 70 characters a line at 1440).
- `/about`: the H1 is `--text-display-s` at 36ch (two lines at desktop) and the portrait is sticky beside the long column; static again at 64rem and under.
- `/contact`: Turnstile runs `interaction-only` and the widget leaves the layout (and the form's two gaps) unless Cloudflare asks something of the visitor.
- Project rows show the project's site link and every store listing that is a real address (App Store, TestFlight), not just the first.

## Second critique (2026-12-04, Lucas chose after the second critique)
- Home hero contents: the slogan, the Memoji / "Looking for work" / GitHub row, the bio and the one button. Nothing else; on phones the row of four app icons stays after the name row. The contribution graph is out of the hero (it supersedes the graph-and-sentence row above). At 1440x900 the button ends at 526px and the showcase stage starts at 674px; at 390x844 the button ends at 635px and the stage starts at 753px, so both are on screen one.
- Graph position: on the plain page right under the showcase band and before the career timeline, as a flat hairline panel (`.graph`, `.graph-body`) of its own, centred, with no heading (none exists to reuse; the figures name it). It fades up on scroll and its days fill and its figures count when it comes into view, not on load.
- Graph headline is public activity only (2026-12-04, Lucas): "contributions" shows the calendar total less `restricted` from the stats payload (done in `ContributionGraph.vue`; `server/sources/github.ts` still returns `contributions` unchanged and `restricted` beside it). Repos touched and PRs opened are left as the payload gives them. The squares cannot be split, so a small muted note under them reads "Squares include private repos." The dev mock sets `restricted` to half its total so the subtraction shows.
- Showcase row defaults (home only; `/projects` rows are unchanged): name, status chip (only when not Active, e.g. Pre-release), platforms and one link, the store listing when the project has one, else the site ("Website" or "Play live"). The year and the other links sit in the row's open state with the summary (hover, focus, or the active row), in `utils/projectLinks.ts` terms the `more` links. They are hidden (not focusable) until the row is open, and focusing the row's title opens it, so the keyboard reaches them. On touch and coarse-pointer devices (`(hover: none), (pointer: coarse)`) there is nothing to hover, so every row shows its full content by default (summary, year and all links) and a tap goes straight to the project; there is no first-tap-opens step (2026-12-04, Lucas, after the PR review). The expand animation is unchanged.
- The showcase's screenshots no longer step by themselves on load (they started 3s after load and the crossfade caught a half-scaled frame): stepping starts at the first hover or focus in the panel, like the project auto-advance.
- The Now strip sits in the hero, between the name/status/GitHub row and the bio, keeping its bordered strip look (2026-12-09, Lucas: below the showcase it read as a footnote to the projects). He accepted that the hero gets about 80px taller, so at 1280x720 the showcase no longer peeks above the fold (1440x900 still does).
- Project page section order: header, "Why I built it" (the motive), the facts panel, screenshots, "What's inside", then "In depth". Order only, no copy changed. The facts are labels now, not h3s under a hidden h2, so no heading sits straight on a subheading in the template. "In depth" stays an h2 and the writeup's own headings come from the markdown, which is Lucas's: `cresthold.md` has "What you can store" straight above "Inventory items" (h2 onto h3), left as written.
- Two project orders, on purpose: home keeps its hand-picked order (Mangasteen, Shiritori, Cresthold, Rolesmith) and `/projects` keeps date order (newest first). The first critique read this as an inconsistency; Lucas decided to keep both and change neither.
- Polish: the `/blog` H1 is `--text-section` at 40ch (two lines at 1440); `p.closing-line` is body copy at line-height 1.3 (heads stay 1.04); `/about` is a grid of rows (the portrait beside the bio, each heading beside its list, the heading sticky), so neither column runs far past the other; the blog empty state keeps one filled primary and the outline secondary (`btn--ghost`).
