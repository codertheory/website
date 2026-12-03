# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start dev server at http://localhost:3000
- `npm run build` — production build
- `npm run generate` — static site generation
- `npm run preview` — preview the production build locally
- `npx eslint .` — lint (config is `eslint.config.mjs`, which extends Nuxt's auto-generated `.nuxt/eslint.config.mjs`; run `nuxt prepare` first if `.nuxt/` is missing — `npm install` does this automatically via `postinstall`)

There is no test framework configured.

## Architecture

This is a **Nuxt 4** (Vue 3) project for **codertheory.dev**, the personal brand umbrella under which all products are released.

- Source root is `app/` (Nuxt 4 default — components, pages, layouts, composables go here, not at the project root).
- Entry: `app/app.vue` — currently scaffolded with `<NuxtWelcome />`; replace with the real shell + `<NuxtPage />` when implementing routes.
- `nuxt.config.ts` enables modules: `@nuxt/content` (markdown-driven content), `@nuxt/eslint`, `@nuxt/fonts` (the site's three faces, Syne, DM Sans and Space Mono, are self-hosted from `public/fonts` with their `@font-face` in tokens.css; do not pull from a font CDN), `@nuxt/hints`, `@nuxt/icon`, `@nuxt/image`.
- TypeScript: `tsconfig.json` is a thin file that delegates to the four configs Nuxt generates under `.nuxt/` — do not add `compilerOptions` here; configure via `nuxt.config.ts` instead.
- Routing: file-based via `app/pages/`. Project detail and blog post pages will use `[slug].vue` dynamic routes per the design spec.
- Content: blog posts and project copy are expected in a `content/` directory consumed by `@nuxt/content` (the design handoff explicitly says markdown content drives copy; the design dictates only structure and styling).

## Vue SFC conventions

Enforced by ESLint (`eslint.config.mjs`) — `npx eslint . --fix` will reorder/reindent.

- **Block order**: `<template>` → `<script>` → `<style>` (`vue/block-order`).
- **Script indent**: 4 spaces, with `baseIndent: 1` so script body is indented one level deeper than the `<script>` tag (`vue/script-indent`).

## Design system — required reading before any UI work

`design.md` at the root is the **locked system** (chosen 2026-12-02: Hallmark full redesign, Console theme, brand amber and logo kept). Read it before touching pages or components. `app/assets/css/tokens.css` is the only place a colour or font is named. It replaces the "bench ledger" direction and the `design_handoff_codertheory_redesign/` look; the handoff folder stays for the logo source (`hero-logo.svg`) and interaction notes only.

- **Theming**: light/dark by `data-theme="light"|"dark"` on `<html>` (light = Console `paper`, dark = `graphite`), persisted in `localStorage` under `theme`, `prefers-color-scheme` as the first-load default.
- **Meanings**: amber is a person (Lucas, his status, the one primary action); cool blue is a record (dates, years, versions, domains). Type is three tiers (2026-12-02): Syne for the wordmark and headings, DM Sans for body, Space Mono for small uppercase metadata (nav, buttons, tags, dates); dates, years and domains also take the cool colour.
- **Empty states** open with `TerminalPanel` (kept by request): a real command that comes back empty, then a waiting prompt, no drawn window dots.
