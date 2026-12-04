<template>
  <div
    ref="root"
    :class="['panels', 'featured-panels', 'showcase', { 'is-playing': playing }]"
    @mouseenter="hold(true); engage()"
    @mouseleave="hold(false)"
    @focusin="hold(true); engage()"
    @focusout="onFocusOut"
  >
    <!-- The stage: one still per project, crossfading to whichever row is active. -->
    <figure class="showcase-shot">
      <div ref="stage" class="showcase-stage" @pointermove="tilt" @pointerleave="untilt">
        <template v-for="(item, i) in items" :key="item.slug">
          <template v-if="item.shots.length">
            <NuxtImg
              v-for="(s, j) in item.shots"
              :key="s.src"
              :class="['showcase-still', { 'is-on': i === active && j === shot }]"
              :src="s.src"
              :alt="i === active && j === shot ? s.alt : ''"
              :aria-hidden="i === active && j === shot ? undefined : 'true'"
              width="1440"
              height="900"
              sizes="100vw md:760px"
              :loading="i === home && j === 0 ? 'eager' : 'lazy'"
              :fetchpriority="i === home && j === 0 ? 'high' : undefined"
            />
          </template>
          <!-- No screenshot yet, and none may be invented: the project's own
               "why" in his words, set on the plain stage (2026-12-04). -->
          <div v-else :class="['showcase-still', 'showcase-why', { 'is-on': i === active }]" :aria-hidden="i === active ? undefined : 'true'">
            <p class="showcase-why-text">
              <template v-for="(seg, k) in item.why" :key="k">
                <em v-if="seg.em">{{ seg.text }}</em>
                <template v-else>{{ seg.text }}</template>
              </template>
            </p>
          </div>
        </template>
        <!-- Which of the active project's screenshots is showing; each one is a button. -->
        <div v-if="current.shots.length > 1" class="showcase-dots">
          <button
            v-for="(s, j) in current.shots"
            :key="s.src"
            type="button"
            :class="['showcase-dot', { 'is-on': j === shot }]"
            :aria-label="`Screenshot ${j + 1} of ${current.shots.length}`"
            :aria-pressed="j === shot"
            @click="showShot(j)"
          />
        </div>
      </div>
      <figcaption>
        <Transition name="cap" mode="out-in">
          <div :key="current.slug" class="showcase-cap">
            <NuxtLink class="showcase-name" :to="current.href">{{ current.project.title }}</NuxtLink>
            <!-- One link: the address it opens, or its label when it has no site. -->
            <a v-if="current.live" class="btn btn--sm showcase-link" :href="current.live.href" target="_blank" rel="noopener">
              <TechIcon :icon="linkIcon(current.live)" />
              <span v-if="current.domain" class="showcase-domain measured">{{ current.domain }}</span>
              <template v-else>{{ current.live.label }}</template>
              <ExternalIcon />
            </a>
          </div>
        </Transition>
      </figcaption>
    </figure>

    <!-- The list: hovering or focusing a row makes it the active one and opens its summary. -->
    <div class="featured-list">
      <ul ref="list" class="prow-list showcase-rows" @keydown="onKey">
        <li
          v-for="(item, i) in items"
          :key="item.slug"
          :class="['showcase-row', { 'is-active': i === active }]"
          @mouseenter="pick(i)"
          @focusin="pick(i)"
          @pointerdown.capture="onPointerDown($event, i)"
          @click.capture="onTapRow"
        >
          <!-- By default: name, status, platforms and one link. -->
          <ProjectRow :project="item.project" compact primary-only />
          <span v-if="i === active" :key="`run-${run}`" class="showcase-progress" aria-hidden="true" />
          <!-- The open state (hover, focus, or a first tap on touch): the
               summary, then the year and the links the row left out. -->
          <div class="showcase-sum">
            <div class="showcase-sum-in">
              <p :aria-hidden="i === active ? undefined : 'true'">{{ item.project.tag }}</p>
              <p v-if="item.year || item.more.length" class="showcase-more">
                <time v-if="item.year" class="prow-year" :datetime="item.year">{{ item.year }}</time>
                <a v-for="l in item.more" :key="l.href" class="prow-ext" :href="l.href" target="_blank" rel="noopener">
                  <TechIcon :icon="linkIcon(l)" /> {{ l.label }} <ExternalIcon />
                </a>
              </p>
            </div>
          </div>
        </li>
      </ul>
      <!-- A footer the height of the caption beside it, so the two buttons share a line. -->
      <div class="featured-foot">
        <NuxtLink class="btn btn--sm featured-all" to="/projects">
          All {{ total }} projects <ArrowRight />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
    import { linkIcon } from '~/data/icons'

    type ProjectLink = { label: string, href: string, kind?: string }
    type Shot = { src: string, alt?: string }
    type Project = {
        path?: string
        title: string
        tag: string
        tone?: string
        icon?: string
        iconImage?: string
        iconImageDark?: string
        iconImageTile?: boolean
        links?: ProjectLink[]
        screenshots?: Shot[]
        why?: string
        [key: string]: unknown
    }

    const props = defineProps<{
        projects: Project[]
        total: number
        // The project shown first, and the one the stage settles back to.
        start?: string
        // Trimmed hero crops that replace a project's first screenshot here.
        heroStills?: Record<string, string>
    }>()

    const slugOf = (p: Project) => (p.path || '').split('/').filter(Boolean).pop() || ''

    const items = computed(() => props.projects.map((project) => {
        const slug = slugOf(project)
        const shots = (project.screenshots || []).map((s, j) => ({
            // The first screenshot can be swapped for a trimmed hero crop.
            src: j === 0 && props.heroStills?.[slug] ? props.heroStills[slug]! : s.src,
            alt: s.alt || `${project.title} screenshot`
        }))
        const live = (project.links || []).find(l => l.kind === 'site') || (project.links || [])[0] || null
        return {
            slug,
            project,
            shots,
            why: emphasisSegments(project.why),
            live,
            year: projectYear(project),
            more: splitLinks(project).more,
            domain: live?.kind === 'site' ? live.href.replace(/^https?:\/\//, '').replace(/\/$/, '') : '',
            href: `/projects/${slug}`
        }
    }))

    const home = computed(() => Math.max(0, items.value.findIndex(i => i.slug === props.start)))
    const root = ref<HTMLElement>()
    // Hover, focus, the arrow keys and the 6s auto-advance (useAutoCycle).
    // Leaving the panel keeps the last project shown rather than snapping back,
    // so moving toward its caption link never changes what it points to.
    const { active, pick, run, playing, reduced, hold, onFocusOut, onKey } = useAutoCycle(root, () => items.value.length, {
        start: home,
        focusSelector: '.showcase-row .prow-link'
    })
    const shot = ref(0)
    const current = computed(() => items.value[active.value] || items.value[0]!)
    watch(active, () => {
        shot.value = 0
        restartShots()
        nextTick(() => setTimeout(keepInView, 420))
    })

    // When the list scrolls, keep the open row in sight, moving only the list
    // (never the page). Waits for the summary to finish opening.
    const list = ref<HTMLElement>()
    const keepInView = () => {
        const box = list.value
        const row = box?.querySelectorAll<HTMLElement>('.showcase-row')[active.value]
        if (!box || !row || box.scrollHeight <= box.clientHeight) return
        const top = row.offsetTop
        const bottom = top + row.offsetHeight
        const behavior = reduced.value ? 'auto' : 'smooth'
        if (top < box.scrollTop) box.scrollTo({ top, behavior })
        else if (bottom > box.scrollTop + box.clientHeight) box.scrollTo({ top: bottom - box.clientHeight, behavior })
    }

    // ---- Screenshots: the active project steps through its own every 3s.
    const SHOT_MS = 3000
    // Nothing steps on load (2026-12-04): the first hover or focus in the panel
    // starts it, so the first screen never crossfades by itself mid-read.
    const engaged = ref(false)
    const engage = () => {
        if (engaged.value) return
        engaged.value = true
        restartShots()
    }
    let shotTimer: ReturnType<typeof setInterval> | undefined
    const restartShots = () => {
        clearInterval(shotTimer)
        if (!engaged.value || reduced.value || current.value.shots.length < 2) return
        shotTimer = setInterval(() => { shot.value = (shot.value + 1) % current.value.shots.length }, SHOT_MS)
    }
    const showShot = (j: number) => { shot.value = j; restartShots() }

    // ---- Touch: there is no hover, so the first tap on a row opens it (its
    // summary, year and other links) and a second tap goes to the project. A
    // row's own link (the store or the site) always opens straight away.
    let tapOpens = false
    const onPointerDown = (e: PointerEvent, i: number) => { tapOpens = e.pointerType === 'touch' && i !== active.value }
    const onTapRow = (e: MouseEvent) => {
        if (!tapOpens) return
        tapOpens = false
        if ((e.target as HTMLElement).closest('.prow-ext')) return
        e.preventDefault()
        e.stopPropagation()
    }

    // ---- Tilt: the stage leans a degree or two toward a fine pointer.
    const stage = ref<HTMLElement>()
    let canTilt = false
    let tiltQueued = false
    let lastEvent: PointerEvent | undefined
    const tilt = (e: PointerEvent) => {
        if (!canTilt || e.pointerType !== 'mouse') return
        lastEvent = e
        if (tiltQueued) return
        tiltQueued = true
        requestAnimationFrame(() => {
            tiltQueued = false
            const el = stage.value
            if (!el || !lastEvent) return
            const r = el.getBoundingClientRect()
            const x = (lastEvent.clientX - r.left) / r.width - 0.5
            const y = (lastEvent.clientY - r.top) / r.height - 0.5
            el.style.setProperty('--ry', `${(x * 3).toFixed(2)}deg`)
            el.style.setProperty('--rx', `${(-y * 2).toFixed(2)}deg`)
        })
    }
    const untilt = () => {
        stage.value?.style.setProperty('--ry', '0deg')
        stage.value?.style.setProperty('--rx', '0deg')
    }

    // ---- Height: the panel is as tall as the list at its tallest (every row
    // closed plus the longest summary open), so nothing scrolls and opening a
    // summary never resizes it. Re-measured when the width or fonts change.
    // The open summary's bottom padding, plus a few px against sub-pixel rounding.
    const SUMMARY_PAD = 16 + 4
    const measure = () => {
        const el = root.value
        if (!el || !list.value) return
        const rows = [...list.value.querySelectorAll<HTMLElement>('.showcase-row')]
        const closed = rows.reduce((h, r) => h + (r.querySelector<HTMLElement>('.prow')?.offsetHeight || 0) + 1, 0)
        const longest = Math.max(0, ...rows.map(r => r.querySelector<HTMLElement>('.showcase-sum-in')?.scrollHeight || 0))
        const foot = el.querySelector<HTMLElement>('.featured-foot')?.offsetHeight || 0
        el.style.setProperty('--showcase-min', `${Math.ceil(closed + longest + SUMMARY_PAD + foot)}px`)
    }
    let ro: ResizeObserver | undefined
    onMounted(() => {
        canTilt = !reduced.value && window.matchMedia('(hover: hover) and (pointer: fine)').matches
        restartShots()
        measure()
        document.fonts?.ready.then(measure)
        ro = new ResizeObserver(() => measure())
        if (root.value) ro.observe(root.value)
    })
    onBeforeUnmount(() => {
        clearInterval(shotTimer)
        ro?.disconnect()
    })
</script>
