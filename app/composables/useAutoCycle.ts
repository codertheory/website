import type { MaybeRefOrGetter, Ref } from 'vue'

type Options = {
    // Index shown first.
    start?: MaybeRefOrGetter<number>
    // How long each item stays before the next one, in ms.
    interval?: number
    // The element inside each row that takes focus when the arrow keys move.
    focusSelector?: string
}

// The active item of a list that can move on by itself: the next one every
// `interval` while nobody hovers or focuses inside `root`, it is on screen and
// the tab is visible; hover, focus and the up and down arrows pick one by hand.
// It never starts on load (2026-12-04): the first hover, focus or arrow key in
// `root` is what switches it on. Off under reduced motion. `run` changes with every turn, to re-key a
// progress line so it starts over. Used by the home showcase and timeline.
export function useAutoCycle(root: Ref<HTMLElement | undefined>, count: MaybeRefOrGetter<number>, options: Options = {}) {
    const interval = options.interval ?? 6000
    const active = ref(toValue(options.start) ?? 0)
    const run = ref(0)
    const held = ref(false)
    // Set by the first interaction with the panel; until then nothing advances.
    const engaged = ref(false)
    const inView = ref(false)
    const pageVisible = ref(true)
    const reduced = ref(false)

    const pick = (i: number) => { active.value = i }

    const playing = computed(() => engaged.value && !reduced.value && !held.value && inView.value && pageVisible.value && toValue(count) > 1)
    let timer: ReturnType<typeof setInterval> | undefined
    watch(playing, (on) => {
        clearInterval(timer)
        run.value++
        if (!on) return
        timer = setInterval(() => {
            pick((active.value + 1) % toValue(count))
            run.value++
        }, interval)
    })

    const hold = (on: boolean) => {
        held.value = on
        if (on) engaged.value = true
    }
    const onFocusOut = (e: FocusEvent) => {
        if (!root.value?.contains(e.relatedTarget as Node | null)) held.value = root.value?.matches(':hover') ?? false
    }

    const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        engaged.value = true
        const n = toValue(count)
        const next = (active.value + (e.key === 'ArrowDown' ? 1 : n - 1)) % n
        pick(next)
        if (options.focusSelector) root.value?.querySelectorAll<HTMLElement>(options.focusSelector)[next]?.focus()
    }

    let io: IntersectionObserver | undefined
    const onVisibility = () => { pageVisible.value = document.visibilityState === 'visible' }
    onMounted(() => {
        reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        io = new IntersectionObserver(([entry]) => { inView.value = !!entry?.isIntersecting }, { threshold: 0.4 })
        if (root.value) io.observe(root.value)
        document.addEventListener('visibilitychange', onVisibility)
    })
    onBeforeUnmount(() => {
        clearInterval(timer)
        io?.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
    })

    return { active, pick, run, playing, reduced, hold, onFocusOut, onKey }
}
