<template>
  <div class="page home">
    <!-- Hero: the line, who he is, the bio and the door to the work. It stops
         short of the fold (2026-12-04) so the top of the showcase shows on load. -->
    <section class="hero wrap" aria-labelledby="hero-title">
      <!-- One column, top to bottom: the line, who he is, what he does, the door. -->
      <div class="hero-stack">
        <HeroSlogan />
        <div class="hero-id">
          <span class="hero-who">
            <NuxtImg class="hero-memoji" src="/portrait.jpg" alt="" width="40" height="40" sizes="80px" />
            <span class="hero-name">Lucas</span>
          </span>
          <NuxtLink class="hero-status" to="/contact?topic=role">
            <span class="status-dot" aria-hidden="true" />
            Looking for work
          </NuxtLink>
          <a class="hero-github" href="https://github.com/codertheory/" target="_blank" rel="noopener"><TechIcon :icon="UI_ICONS.github" /> GitHub</a>
        </div>
        <!-- Now strip: what he is on while looking, beside his status (2026-12-09). -->
        <div v-if="now && nowIsFresh" class="now-wrap">
          <component :is="now.href ? 'a' : 'div'" :href="now.href || undefined" class="now-strip">
            <span class="now-label">Now</span>
            <span class="what">
              <strong>{{ now.focus }}</strong> {{ now.what }}
            </span>
            <ClientOnly>
              <span class="ago measured">updated {{ relativeTime(now.updatedAt) }}</span>
              <template #fallback>
                <span class="ago measured">updated {{ now.updatedAt }}</span>
              </template>
            </ClientOnly>
          </component>
        </div>
        <!-- Phones only: the stack is too tall there for the showcase to peek
             in, so the apps themselves sit in the first screen as a row. -->
        <nav v-if="featured.length" class="hero-work" aria-label="Projects">
          <NuxtLink v-for="p in featured" :key="p.path" class="hero-work-item" :to="p.path || '/projects'">
            <div class="proj-thumb prow-thumb">
              <div :class="['icon-mark', { 'icon-mark--img': p.iconImage && !p.iconImageTile, 'icon-mark--tile': p.iconImage && p.iconImageTile }]">
                <ProjectIcon :image="p.iconImage" :image-dark="p.iconImageDark" :glyph="p.icon" alt="" />
              </div>
            </div>
            <span class="hero-work-name">{{ p.title }}</span>
          </NuxtLink>
        </nav>
        <div class="hero-aside">
          <p class="hero-sub">
            I'm a self-taught full-stack developer in Edmonton. Over 7 years of Python on the back and Vue or React on the front, and lately a lot of Kotlin and Swift for my own apps.
          </p>
          <NuxtLink class="btn btn--primary" to="/projects">See what I've built</NuxtLink>
        </div>
      </div>
    </section>

    <!-- The featured apps on their own band, right under the hero. A plain
         wrapper takes the scroll reveal (the panel's classes are reactive). -->
    <section v-if="featured.length" id="featured" class="featured wrap" aria-labelledby="featured-title">
      <h2 id="featured-title" class="path-h featured-head">Things I've built</h2>
      <div class="featured-body">
        <FeaturedShowcase
          :projects="featured"
          :total="(projects || []).length"
          start="shiritori"
          :hero-stills="{ shiritori: '/shots/shiritori-lobby-hero.webp' }"
        />
      </div>
    </section>

    <!-- The graph sits on the plain page under the showcase (2026-12-04), a flat
         panel of its own, not part of the hero. No heading: the figures name it. -->
    <section class="wrap graph">
      <div class="graph-body">
        <ContributionGraph />
      </div>
    </section>

    <!-- Dates and roles only; the About page has the detail. Words are from there. -->
    <CareerTimeline />

    <section class="wrap closing">
      <p class="closing-line">Got a role, or a question about one of these? Send me a note.</p>
      <NuxtLink class="btn btn--primary" to="/contact">Get in touch</NuxtLink>
    </section>
  </div>
</template>

<script setup lang="ts">
    import { UI_ICONS } from '~/data/icons'

    const slugFromPath = (path: string | undefined) => (path || '').split('/').filter(Boolean).pop() || ''

    const { data: projects } = await useProjectList()
    const { data: now } = await useAsyncData('home-now', () =>
        queryCollection('now').first()
    )

    // Shown in the showcase under the hero, in this order.
    const FEATURED = ['mangasteen', 'shiritori', 'cresthold', 'rolesmith']
    const featured = computed(() =>
        FEATURED
            .map(slug => (projects.value || []).find(p => slugFromPath(p.path) === slug))
            .filter((p): p is NonNullable<typeof p> => !!p)
    )

    // A "now" that is months old says the opposite of what it is for, so the
    // strip steps aside until content/now.md is updated.
    const NOW_MAX_AGE_DAYS = 60
    const nowIsFresh = computed(() => {
        const then = new Date(now.value?.updatedAt || '').getTime()
        return !Number.isNaN(then) && Date.now() - then < NOW_MAX_AGE_DAYS * 86_400_000
    })

    const relativeTime = (iso: string | undefined | null) => {
        if (!iso) return ''
        const then = new Date(iso).getTime()
        if (Number.isNaN(then)) return ''
        const diffSec = Math.max(0, Math.round((Date.now() - then) / 1000))
        const day = 86_400
        if (diffSec < 60) return 'just now'
        if (diffSec < 3_600) return `${Math.round(diffSec / 60)}m ago`
        if (diffSec < day) return `${Math.round(diffSec / 3_600)}h ago`
        if (diffSec < 30 * day) return `${Math.round(diffSec / day)}d ago`
        if (diffSec < 365 * day) return `${Math.round(diffSec / (30 * day))}mo ago`
        return `${Math.round(diffSec / (365 * day))}y ago`
    }

    useSiteSeo({
        description: "Lucas is a self-taught full-stack developer in Edmonton. This is where he keeps the apps he builds and why he built them."
    })

    // Who the site belongs to, for search results: the person and the site.
    const homeConfig = useRuntimeConfig().public
    const homeUrl = (homeConfig.siteUrl as string).replace(/\/$/, '')
    useHead({
        script: [{
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': [
                    {
                        '@type': 'Person',
                        '@id': `${homeUrl}/#person`,
                        name: homeConfig.siteAuthor,
                        url: `${homeUrl}/`,
                        image: `${homeUrl}/portrait.jpg`,
                        sameAs: [`https://github.com/${homeConfig.githubLogin}`]
                    },
                    {
                        '@type': 'WebSite',
                        '@id': `${homeUrl}/#website`,
                        name: homeConfig.siteName,
                        url: `${homeUrl}/`,
                        author: {'@id': `${homeUrl}/#person`}
                    }
                ]
            })
        }]
    })

</script>
