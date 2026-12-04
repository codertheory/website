<template>
  <!-- The GitHub contribution graph from the earlier home page: 26 weeks as
       columns, days as rows, amber in four steps. A tip names each day. -->
  <div ref="root" class="contrib-wrap">
    <div class="contrib-graph">
      <div class="contrib" role="img" :aria-label="label">
        <span
          v-for="(c, i) in cells"
          :key="i"
          class="contrib-cell"
          :style="{ '--col': i % WEEKS }"
          :data-tip="tipFor(c) || undefined"
          aria-hidden="true"
        >
          <span :class="['contrib-dot', c.level > 0 ? `l${c.level}` : '']" />
        </span>
      </div>
      <!-- The squares cannot be split into public and private; the headline can. -->
      <p class="contrib-note">Squares include private repos.</p>
    </div>
    <!-- The three figures that sat beside the graph, worded as before. -->
    <dl class="contrib-stats">
      <div class="contrib-stat"><dt>contributions</dt><dd :class="['measured', { 'is-live': live }]" :style="width(0)">{{ shown[0] }}</dd></div>
      <div class="contrib-stat"><dt>repos touched</dt><dd :class="['measured', { 'is-live': live }]" :style="width(1)">{{ shown[1] }}</dd></div>
      <div class="contrib-stat"><dt>PRs opened</dt><dd :class="['measured', { 'is-live': live }]" :style="width(2)">{{ shown[2] }}</dd></div>
    </dl>
  </div>
</template>

<script setup lang="ts">
    import githubFixture from '~/data/github.json'

    type Cell = { date: string | null, count: number, level: number }
    type Stats = { contributions?: number, restricted?: number, commits: number, reposTouched: number, pullRequests: number, heatmap: Array<Cell | number> }
    type Envelope = { key: string, generatedAt: string, data: Stats }

    const WEEKS = 26
    const fixture = githubFixture as unknown as Stats
    const { data } = await useFetch<Envelope>('/api/stats/github', {
        key: 'stats-github',
        lazy: true,
        default: () => ({ key: 'github', generatedAt: new Date(0).toISOString(), data: fixture })
    })

    // Development only: a made-up but steady graph ending today, so the layout
    // can be judged without a token. Seeded, so server and client agree.
    const mock = (): Stats => {
        let seed = 7
        const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
        const end = new Date()
        end.setUTCHours(0, 0, 0, 0)
        const start = new Date(end)
        start.setUTCDate(end.getUTCDate() - end.getUTCDay() - (WEEKS - 1) * 7)
        const rows: Cell[][] = Array.from({ length: 7 }, () => [])
        let total = 0
        for (let w = 0; w < WEEKS; w++) {
            for (let d = 0; d < 7; d++) {
                const day = new Date(start)
                day.setUTCDate(start.getUTCDate() + w * 7 + d)
                if (day > end) { rows[d]!.push({ date: null, count: 0, level: 0 }); continue }
                const busy = d > 0 && d < 6 ? 0.75 : 0.35
                const count = rand() < busy ? Math.ceil(rand() * rand() * 14) : 0
                total += count
                const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 9 ? 3 : 4
                rows[d]!.push({ date: day.toISOString().slice(0, 10), count, level })
            }
        }
        return { contributions: total, restricted: Math.floor(total / 2), commits: total, reposTouched: 6, pullRequests: 14, heatmap: rows.flat() }
    }

    const stats = computed<Stats>(() => import.meta.dev ? mock() : (data.value?.data ?? fixture))
    const cells = computed<Cell[]>(() =>
        stats.value.heatmap.map(c => typeof c === 'number' ? { date: null, count: 0, level: c } : c)
    )
    // The headline counts public activity only: the calendar total less what
    // GitHub holds back as private (decided 2026-12-04). The squares cannot be
    // split that way, hence the note under them.
    const total = computed(() => Math.max(0, (stats.value.contributions ?? stats.value.commits) - (stats.value.restricted ?? 0)))
    const label = computed(() => `GitHub contributions, last six months: ${total.value}`)

    // ---- The figures count up from zero once the card is on screen. The
    // server renders the real numbers, so they read without script; under
    // reduced motion they never move.
    const figures = computed(() => [total.value, stats.value.reposTouched, stats.value.pullRequests])
    const counting = ref<number[] | null>(null)
    const shown = computed(() => counting.value ?? figures.value)
    // Until the count begins the figures stay hidden (contrib-stat CSS, script
    // only), so the real number never flashes up before counting from zero.
    const live = ref(false)
    // Each figure holds its final width, so its label never slides as it counts.
    const width = (i: number) => ({ minWidth: `${String(figures.value[i] ?? '').length}ch` })
    const COUNT_MS = 1200
    const root = ref<HTMLElement>()
    let frame = 0
    let io: IntersectionObserver | undefined
    const startCount = () => {
        // The card's own scroll reveal (motion.css) lands first.
        const delay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-long')) || 0
        const target = figures.value
        counting.value = target.map(() => 0)
        live.value = true
        let start = 0
        const step = (now: number) => {
            if (!start) start = now + delay
            const t = Math.min(1, Math.max(0, (now - start) / COUNT_MS))
            const eased = 1 - Math.pow(1 - t, 3)
            counting.value = target.map(n => Math.round(n * eased))
            if (t < 1) frame = requestAnimationFrame(step)
            else counting.value = null
        }
        frame = requestAnimationFrame(step)
    }
    onMounted(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { live.value = true; return }
        // The card sits below the first screen, so the count waits until it shows.
        io = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return
            io?.disconnect()
            startCount()
        }, { threshold: 0.5 })
        if (root.value) io.observe(root.value)
    })
    onBeforeUnmount(() => { io?.disconnect(); cancelAnimationFrame(frame) })

    const tipDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    const tipFor = (c: Cell) => {
        if (!c.date) return null
        const when = tipDate.format(new Date(`${c.date}T00:00:00Z`))
        const what = c.count === 0 ? 'No contributions' : `${c.count} contribution${c.count === 1 ? '' : 's'}`
        return `${what} on ${when}`
    }
</script>
