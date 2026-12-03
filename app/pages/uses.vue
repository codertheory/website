<template>
  <div v-if="doc" class="page">
    <section class="wrap-narrow page-head">
      <h1>
        The tools I actually reach for.
      </h1>
      <p class="page-lede">{{ doc.lede }}</p>
      <p class="uses-meta">updated <span class="measured">{{ formatDate(doc.updatedAt) }}</span></p>
    </section>

    <article class="prose uses-body">
      <ContentRenderer :value="doc" :components="{ strong: UsesStrong }" />
    </article>
  </div>
</template>

<script setup lang="ts">
    import UsesStrong from '~/components/UsesStrong.vue'

    const { data: doc } = await useAsyncData('uses-page', () => queryCollection('uses').first())

    if (!doc.value) {
        throw createError({statusCode: 404, statusMessage: 'Uses page not found', fatal: true})
    }

    const formatDate = (s: string | undefined) => {
        if (!s) return ''
        const d = new Date(s)
        return Number.isNaN(d.getTime())
            ? s
            : d.toLocaleDateString('en-US', {month: 'long', year: 'numeric', timeZone: 'UTC'})
    }

    useSiteSeo({
        title: 'Uses',
        description: 'The editors, languages, infrastructure and small tools Lucas actually reaches for.'
    })
</script>
