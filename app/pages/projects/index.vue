<template>
  <div class="page">
    <section class="wrap page-head">
      <h1 class="h-section proj-title">
        Things I've shipped. Apps, scripts, bots and tools.
      </h1>
      <p class="page-lede">
        Some I'm still working on and some I've stopped, but I learned something from every one of them.
      </p>
    </section>

    <section class="wrap proj-index">
      <div class="proj-filters">
        <!-- Only worth choosing between once there are enough projects to sort. -->
        <template v-if="showFilters">
          <button
            v-for="f in platformFilters"
            :key="f"
            :class="['proj-filter', { 'is-active': platform === f }]"
            :aria-pressed="platform === f"
            @click="platform = f"
          >
            <TechIcon :icon="FILTER_ICONS[f]" />{{ f }}
          </button>
          <span class="proj-filter-spacer" />
        </template>
        <span class="proj-filter-count">
          {{ filteredProjects.length }} {{ filteredProjects.length === 1 ? 'project' : 'projects' }}
        </span>
      </div>

      <EmptyDirectory v-if="(projects || []).length === 0" kind="projects" />
      <EmptyFilter
        v-else-if="filteredProjects.length === 0"
        :filter="platform"
        :filters="platformFilters"
        kind="projects"
        @update:filter="platform = $event"
      />
      <ul v-else class="prow-list">
        <li v-for="p in filteredProjects" :key="p.path">
          <ProjectRow :project="p" show-stack />
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
    import { FILTER_ICONS } from '~/data/icons'

    const { data: projects } = await useProjectList()

    const PLATFORM_FILTERS = ['All', 'iOS', 'Web', 'Desktop', 'CLI', 'Bot'] as const

    // Only offer a platform that at least one project answers to.
    const matchesPlatform = (p: { platforms?: string[], type?: string }, f: string) =>
        (p.platforms || []).some(pl => pl.toLowerCase() === f) || (p.type || '').toLowerCase().includes(f)
    const platformFilters = computed<string[]>(() =>
        PLATFORM_FILTERS.filter(f => f === 'All' || (projects.value || []).some(p => matchesPlatform(p, f.toLowerCase())))
    )

    // The chips only appear from this many projects up (2026-12-04, Lucas):
    // with five, a filter row is more to read than the list it filters.
    const MIN_PROJECTS_FOR_FILTERS = 8
    const showFilters = computed(() => (projects.value || []).length >= MIN_PROJECTS_FOR_FILTERS)

    // The filter lives in the URL so Back from a project returns to the same
    // list. Anything the URL carries that is not a real filter means "All".
    const route = useRoute()
    const router = useRouter()
    const fromQuery = (v: unknown) =>
        (showFilters.value && typeof v === 'string' && platformFilters.value.includes(v) ? v : 'All')
    const platform = computed<string>({
        get: () => fromQuery(route.query.platform),
        set: (pl) => {
            router.replace({ query: pl !== 'All' ? { platform: pl } : {} })
        }
    })

    const filteredProjects = computed(() => {
        const items = projects.value || []
        if (platform.value === 'All') return items
        const f = platform.value.toLowerCase()
        return items.filter(p => matchesPlatform(p, f))
    })

    useSiteSeo({
        title: 'Projects',
        description: "Things Lucas has shipped. Apps, scripts, bots and tools, some still in progress and some archived."
    })

</script>
