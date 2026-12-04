<template>
  <div v-if="doc" class="page">
    <section class="wrap page-head">
      <h1 class="about-title">
        {{ doc.headlineBefore }}{{ doc.headlineName }}{{ doc.headlineAfter }}
      </h1>
    </section>

    <section class="wrap about-body">
      <div class="about-grid">
        <div class="about-portrait">
          <NuxtImg
            :src="doc.portrait.src"
            :alt="doc.portrait.alt"
            width="800"
            height="800"
            sizes="280px"
            loading="eager"
          />
        </div>

        <!-- The grid places these two to a row (2026-12-04): the portrait beside
             the bio, each heading beside its list, so neither column runs far
             past the other. Reading order is unchanged. -->
        <div class="about-bio">
          <ContentRenderer :value="doc" />
        </div>

        <div class="about-head">
          <h2 class="about-meta">{{ doc.timelineHeading }}</h2>
          <p class="about-meta-sub">{{ doc.timelineSub }}</p>
        </div>
        <ul class="timeline">
          <li v-for="(t, i) in timeline" :key="i">
            <div class="when">{{ t.when }}</div>
            <div class="what">{{ t.what }}</div>
            <div class="where">{{ t.where }}</div>
          </li>
        </ul>

        <div class="about-head">
          <h2 class="about-meta">{{ doc.skillsHeading }}</h2>
          <p class="about-meta-sub">{{ doc.skillsSub }}</p>
        </div>
        <div class="skills">
          <span v-for="s in doc.skills" :key="s" class="chip"><TechIcon :name="s" />{{ s }}</span>
        </div>

        <div class="about-cta">
          <NuxtLink class="btn btn--primary" to="/contact">
            {{ doc.ctaLabel }} <ArrowRight />
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
    import { timeline } from '~/data/timeline'

    const { data: doc } = await useAsyncData('about-page', () => queryCollection('about').first())

    if (!doc.value) {
        throw createError({statusCode: 404, statusMessage: 'About page not found', fatal: true})
    }

    useSiteSeo({
        title: doc.value.title,
        description: doc.value.description,
        type: 'profile'
    })
</script>
