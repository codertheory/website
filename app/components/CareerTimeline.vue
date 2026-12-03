<template>
  <section class="wrap career" aria-labelledby="career-title">
    <div class="career-head">
      <h2 id="career-title" class="path-h">The path so far</h2>
      <NuxtLink class="btn btn--sm" to="/about">About <ArrowRight /></NuxtLink>
    </div>

    <!-- A plain wrapper for the scroll reveal: the panel's own classes are
         reactive, and Vue would overwrite a class the reveal adds to it. -->
    <div class="career-body">
    <div
      ref="root"
      :class="['panels', 'career-panels', { 'is-playing': playing }]"
      @mouseenter="hold(true)"
      @mouseleave="hold(false)"
      @focusin="hold(true)"
      @focusout="onFocusOut"
    >
      <!-- The roles on their spine. Hovering, focusing or the arrow keys pick one. -->
      <ol class="career-list" @keydown="onKey">
        <li
          v-for="(t, i) in items"
          :key="t.when"
          :class="['career-row', { 'is-active': i === active }]"
          @mouseenter="pick(i)"
        >
          <button type="button" class="career-pick" :aria-pressed="i === active" aria-controls="career-stage" @focus="pick(i)" @click="pick(i)">
            <time class="when">{{ t.when }}</time>
            <span class="what">{{ t.what }}</span>
          </button>
          <span v-if="i === active" :key="`run-${run}`" class="career-progress" aria-hidden="true" />
        </li>
      </ol>

      <!-- The stage: the active role, set large, with its summary. -->
      <div id="career-stage" class="career-stage" :aria-live="playing ? 'off' : 'polite'">
        <!-- Every role sits in the same cell, so the stage is as tall as the
             longest one at any width and never changes size between them. -->
        <div class="career-cards">
          <div
            v-for="(t, i) in items"
            :key="t.when"
            :class="['career-card', { 'is-on': i === active }]"
            :aria-hidden="i === active ? undefined : 'true'"
          >
            <time class="career-when">{{ t.when }}</time>
            <h3 class="career-what">{{ t.what }}</h3>
            <p class="career-sum">{{ t.where }}</p>
          </div>
        </div>
        <p class="career-count measured" aria-hidden="true">{{ pad(active + 1) }} / {{ pad(items.length) }}</p>
      </div>
    </div>
    </div>
  </section>
</template>

<script setup lang="ts">
    import { timeline } from '~/data/timeline'

    // The same roles and summaries as the About page, in the same order.
    const items = timeline
    const root = ref<HTMLElement>()
    const { active, pick, run, playing, hold, onFocusOut, onKey } = useAutoCycle(root, items.length, {
        focusSelector: '.career-pick'
    })
    const pad = (n: number) => String(n).padStart(2, '0')
</script>
