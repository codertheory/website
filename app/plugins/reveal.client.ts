// Scroll reveals: rows and sections fade up once as they enter the viewport.
//
// Content is never hidden by the server render. On each page this plugin marks
// the targets, shows straight away the ones already on screen, and only then
// adds `reveal-on` to <html>, which is what lets CSS hide the rest until they
// arrive. If the script never runs, nothing is hidden. Under reduced motion it
// does nothing at all.
const TARGETS = [
    '.featured-head',
    '.featured-body',
    '.graph-body',
    '.career-head',
    '.career-body',
    '.prow-list > li',
    '.closing',
    '.timeline > li',
    '.shot',
    '.story-block',
    '.post-next',
    '.skills',
    '.contact-body > *'
].join(', ')

// The showcase arrives as one piece (.featured-body), not row by row.
const SKIP_INSIDE = '.featured-panels'

export default defineNuxtPlugin((nuxtApp) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const root = document.documentElement
    // A scroll check rather than an IntersectionObserver: a fast scroll or a
    // jump to an anchor can carry an element past the viewport without it ever
    // intersecting, and it would stay hidden. Anything at or above the reveal
    // line is shown.
    let pending: HTMLElement[] = []
    let queued = false
    const check = () => {
        queued = false
        const line = window.innerHeight * 0.92
        pending = pending.filter((el) => {
            if (el.getBoundingClientRect().top >= line) return true
            el.classList.add('is-in')
            return false
        })
    }
    const onScroll = () => {
        if (queued || pending.length === 0) return
        queued = true
        requestAnimationFrame(check)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    const mark = () => {
        const viewport = window.innerHeight
        pending = []
        document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
            if (el.closest(SKIP_INSIDE) || el.classList.contains('is-in')) return
            // Stagger siblings that arrive together, a few at most.
            const index = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el)
            el.style.setProperty('--i', String(Math.min(Math.max(index, 0), 5)))
            el.dataset.reveal = ''
            if (el.getBoundingClientRect().top < viewport) el.classList.add('is-in')
            else pending.push(el)
        })
        root.classList.add('reveal-on')
    }

    // Classes must not change until Vue has hydrated the server HTML, or the
    // two disagree: the first page is marked once the app is ready, later
    // pages as each navigation finishes.
    nuxtApp.hook('page:finish', () => {
        if (nuxtApp.isHydrating) return
        requestAnimationFrame(mark)
    })
    onNuxtReady(() => { requestAnimationFrame(mark) })
})
