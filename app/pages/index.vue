<template>
  <div class="page home">
    <!-- Hero: the whole first screen. The line, who he is, the door to the work. -->
    <section class="hero wrap" aria-labelledby="hero-title">
      <span class="hero-stars" aria-hidden="true"><span /></span>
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
        <div class="hero-graph">
          <ContributionGraph />
        </div>
        <div class="hero-aside">
          <p class="hero-sub">
            I'm a self-taught full-stack developer in Edmonton. Over 7 years of Python on the back and Vue or React on the front, and lately a lot of Kotlin and Swift for my own apps.
          </p>
          <NuxtLink class="btn btn--primary" to="/projects">See what I've built</NuxtLink>
        </div>
      </div>
      <!-- The cue down to the next section. -->
      <a v-if="featured.length" class="hero-cue" href="#featured" aria-label="Featured projects">
        <ArrowRight :size="22" />
      </a>
    </section>

    <!-- The featured apps on their own band, below the first screen. A plain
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
      <!-- Now strip -->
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

    const { data: projects } = await useAsyncData('home-projects', () =>
        queryCollection('projects').order('date', 'DESC').all()
    )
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
        description: "Lucas builds small software, mentors newer engineers, and writes about the why behind the code. Projects, posts, and the workshop in one place."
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
