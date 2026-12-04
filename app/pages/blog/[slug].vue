<template>
  <div v-if="post" class="page">
    <section class="wrap-narrow page-head post-hero">
      <div class="post-crumb">
        <NuxtLink to="/blog">Blog</NuxtLink>
        <span>{{ post.cat }}</span>
      </div>
      <h1>{{ post.title }}</h1>
      <div class="post-meta">
        <time :datetime="post.date">{{ formatDate(post.date) }}</time>
        <span>{{ post.cat }}</span>
        <span>{{ readingTime(post) }} min read</span>
      </div>
    </section>

    <article class="prose wrap-narrow">
      <ContentRenderer :value="post" />

      <div v-if="nextPost" class="post-next">
        <div class="label">Next up</div>
        <div class="next-title">{{ nextPost.title }}</div>
        <NuxtLink class="arrow-link" :to="`/blog/${slugFromPath(nextPost.path)}`">
          Read it <ArrowRight />
        </NuxtLink>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
    const route = useRoute()
    const slug = computed(() => String(route.params.slug))
    const newsPath = computed(() => `/news/${slug.value}`)

    const slugFromPath = (path: string | undefined) => (path || '').split('/').filter(Boolean).pop() || ''

    const formatDate = (s: string) => {
        const d = new Date(s)
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    }

    const { data: post } = await useAsyncData(
        () => `post-${slug.value}`,
        () => queryCollection('news').path(newsPath.value).first(),
        { watch: [newsPath] }
    )

    if (!post.value) {
        throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
    }

    // Surround would stop at the ends, but "next up" wraps to the first post,
    // so this stays a list, limited to the two fields the footer shows.
    const { data: allPosts } = await useAsyncData('blog-nav', () =>
        queryCollection('news').order('date', 'DESC').select('path', 'title').all()
    )

    const nextPost = computed(() => {
        const list = allPosts.value || []
        if (list.length === 0) return null
        const idx = list.findIndex(p => p.path === post.value?.path)
        return list[(idx + 1) % list.length] || null
    })

    // Client-side navigation to a bad slug resolves to null after the first load.
    watch(post, (p) => {
        if (!p) showError(createError({ statusCode: 404, statusMessage: 'Post not found' }))
    })

    const config = useRuntimeConfig()
    const siteUrl = (config.public.siteUrl as string).replace(/\/$/, '')

    useSiteSeo(() => {
        const p = post.value
        return {
            title: p?.title,
            description: p?.excerpt,
            // p.image is a layout keyword, not a file; resolvePostImage keeps
            // the site icon rather than pointing og:image at /stack.
            image: p ? resolvePostImage(p.image, siteUrl, config.public.defaultOgImage as string) : undefined,
            imageAlt: p ? `${p.title}, ${p.cat}` : undefined,
            type: 'article',
            publishedTime: p?.date,
            section: p?.cat,
            author: config.public.siteAuthor as string
        }
    })

    useHead(() => {
        const p = post.value
        if (!p) return {}
        const image = resolvePostImage(p.image, siteUrl, config.public.defaultOgImage as string)
        const url = `${siteUrl}/blog/${slug.value}`
        const ldJson = {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: p.title,
            description: p.excerpt,
            image,
            datePublished: p.date,
            articleSection: p.cat,
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
            author: {
                '@type': 'Person',
                name: config.public.siteAuthor as string,
                url: siteUrl
            },
            publisher: {
                '@type': 'Organization',
                name: config.public.siteName as string,
                logo: {
                    '@type': 'ImageObject',
                    url: `${siteUrl}/icon-512.png`
                }
            }
        }
        const embed = buildPostEmbed({
            title: p.title,
            excerpt: p.excerpt,
            url,
            image,
            category: p.cat,
            date: p.date,
            quote: p.quote,
            readingMinutes: readingTime(p)
        })

        const scripts: Array<Record<string, string>> = [
            { type: 'application/ld+json', innerHTML: JSON.stringify(ldJson) }
        ]
        if (embed) {
            const body = serialiseEmbed(embed)
            if (new TextEncoder().encode(body).length <= DISCORD_MAX_BYTES) {
                scripts.push({ id: 'discord:component-embed', type: 'application/json', innerHTML: body })
            }
        }

        return { script: scripts }
    })
</script>
