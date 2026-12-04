# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally (confirmed 2026-10-05):

- **Hiring visitors.** Recruiters, hiring managers and engineers on a panel, arriving from a resume or application link and giving the site a short look. Their job is to decide whether Lucas is worth a conversation.
- **Product users.** People who find Mangasteen, Shiritori or Cresthold and land here looking for what the product is, where to get it, and who makes it.

## Product Purpose

codertheory.dev is Lucas's personal site and the umbrella brand his products are released under. It exists to show what he has built and how he thinks about building it. It succeeds when a hiring visitor can tell within one screen who he is and see real work, and when a product user can find the product they came for.

## Positioning

The site presents both the brand and the person, with the work first. The projects and the reasoning behind them lead; the codertheory slogan and identity support them. Lucas is job-hunting, and the homepage says so quietly: a small status near the hero, not part of the headline.

What a neighbouring portfolio could not copy is the project writing: each project page explains a real motive and the consequence of a specific decision.

## Operating Context

- Hiring visitors usually arrive from a link on a resume or a job application.
- The hiring action on the site is the contact page. There is no resume file on the site.
- Project pages are driven by markdown in `content/projects/`.

## Capabilities and Constraints

- Nuxt 4 with `@nuxt/content`; pages in `app/pages/`, styles in `app/assets/css/`.
- Five projects: Rolesmith, Cresthold, Shiritori, Mangasteen, Iceteabot. Rolesmith replaced the Job Pipeline and InterviewHelper pages in October 2026; their old URLs redirect to it.
- The homepage first viewport features Mangasteen, Shiritori and Cresthold (confirmed 2026-10-05).
- The blog route stays in the primary navigation while it has no posts (confirmed 2026-10-05). It left the hero on 2026-11-24: the hero has one action, "See what I've built", because two hero buttons read as a template.
- The homepage hero opens with a small line (his Memoji, first name, availability status, GitHub), then "Think first. Type second." as the large headline, then his bio and one action (decided 2026-11-24, after a brief text-only hero read as too plain). He may replace the headline with a new line of his own.
- The hero no longer fills the first screen (decided 2026-12-04, Lucas chose after a critique that found no work on screen one): it keeps the headline, the Memoji row, the bio and the one action, and stops short of the fold so the top of the showcase shows on load. The GitHub contribution graph left the hero the same day (second critique) and sits below the showcase; its headline counts public activity only. On phones a row of the four app icons sits in the hero for the same reason. The site's overall direction is quieter, closer to his plain copy.
- The site shows his first name only (decided 2026-11-24).
- Lucas writes all replacement copy himself. Design work may restructure pages and flag copy that needs changing, but does not reword it for him.
- Undecided: whether a resume PDF or a LinkedIn link will be added later.

## Brand Commitments

- Name: codertheory, at codertheory.dev.
- The bulb-and-gears logo and the amber stay. The warm-paper palette, Fraunces and the hard-offset "stamp" shadows were retired on 2026-12-02, when Lucas chose a full Hallmark redesign in a new direction: the Console theme (light `paper`, dark `graphite`), locked in `design.md`. This replaces the 2026-10-05 commitment.
- The site should read as a programmer's home and a small software brand, and still feel welcoming (stated 2026-12-02).
- Voice: plain, modest and candid. No em dashes and no exclamation marks in anything public.

## Evidence on Hand

- Project writeups in `content/projects/*.md`.
- App icons and social images for every project in `public/`.
- Screenshots exist for Shiritori only. The other four projects have none, and none may be invented or mocked up as if real.
- Shiritori is live at shiritoriwithfriends.com. Mangasteen is on the App Store (published October 2026); the Google Play listing is not public yet. Cresthold is in development.
- No blog posts exist yet. No testimonials, client logos or usage numbers exist, and none may be fabricated.

## Product Principles

1. The work leads. A visitor should see something Lucas built before they see decoration.
2. Claim only what the site can show today.
3. Serve both audiences from the same page: who he is for the hiring visitor, where the product lives for the product user.
4. The brand supports the person; it does not stand in front of him.
5. His words are his own. Structure can change around them; the sentences are his to write.
