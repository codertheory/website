<template>
  <header ref="header" :class="['nav', { 'is-pill': pill, 'is-open': open }]">
    <div class="nav-bar">
      <!-- The pill drawn round the row once the page scrolls: exactly the
           row's width, so nothing in it moves sideways. -->
      <span class="nav-pill" aria-hidden="true" />
      <NuxtLink to="/" class="brand">
        <span class="brand-mark"><BrandLogo :size="28" /></span>
        <b>codertheory</b>
        <span class="brand-tld">.dev</span>
      </NuxtLink>

      <nav ref="navLinks" :class="['nav-links', { 'has-ink': ink.ready }]" aria-label="Main">
        <NuxtLink
          v-for="n in NAV"
          :key="n.id"
          :to="n.path"
          :class="['nav-link', { 'is-active': isActive(n.path) }]"
        >
          {{ n.label }}
        </NuxtLink>
        <span
          v-if="ink.ready"
          class="nav-ink"
          aria-hidden="true"
          :style="{ '--ink-x': `${ink.x}px`, '--ink-s': ink.s }"
        />
      </nav>

      <div class="nav-actions">
        <button class="icon-btn" aria-label="Toggle theme" @click="toggle">
          <Transition name="icon-swap">
            <SunIcon v-if="theme === 'dark'" key="sun" />
            <MoonIcon v-else key="moon" />
          </Transition>
        </button>
        <button
          ref="menuButton"
          :class="['hamburger', { 'is-open': open }]"
          aria-label="Menu"
          aria-controls="nav-drawer"
          :aria-expanded="open"
          @click="open = !open"
        >
          <span /><span /><span />
        </button>
      </div>
    </div>

    <!-- Closed means out of the tab order and the accessibility tree, not just transparent. -->
    <nav id="nav-drawer" :class="['nav-drawer', { 'is-open': open }]" :inert="!open" aria-label="Menu">
      <NuxtLink
        v-for="n in NAV"
        :key="n.id"
        :to="n.path"
        :class="['nav-drawer-link', { 'is-active': isActive(n.path) }]"
      >
        {{ n.label }}
      </NuxtLink>
    </nav>
  </header>
</template>

<script setup lang="ts">
    const route = useRoute()
    const { theme, toggle } = useTheme()
    // Shared so the layout can take the page behind the open menu out of the
    // tab order; otherwise Tab walks off the last menu link into covered content.
    const open = useState('nav-open', () => false)
    const menuButton = ref<HTMLButtonElement>()

    const onKeydown = (e: KeyboardEvent) => {
        if (e.key !== 'Escape' || !open.value) return
        open.value = false
        menuButton.value?.focus()
    }
    onMounted(() => window.addEventListener('keydown', onKeydown))

    const NAV = [
        { id: 'home', label: 'Home', path: '/' },
        { id: 'projects', label: 'Projects', path: '/projects' },
        { id: 'blog', label: 'Blog', path: '/blog' },
        { id: 'about', label: 'About', path: '/about' },
        { id: 'contact', label: 'Contact', path: '/contact' }
    ] as const

    const isActive = (path: string) => {
        if (path === '/') return route.path === '/'
        return route.path.startsWith(path)
    }

    watch(() => route.fullPath, () => { open.value = false })

    // The amber rule under the current page slides between links. It is drawn
    // 100px wide and scaled, so only transform moves (motion.css .nav-ink).
    const navLinks = ref<HTMLElement>()
    const ink = reactive({ ready: false, x: 0, s: 0 })
    const placeInk = () => {
        const active = navLinks.value?.querySelector<HTMLElement>('.nav-link.is-active')
        if (!active || !navLinks.value) { ink.s = 0; return }
        // Same 16px inset as the static rule in shell.css.
        const inset = 16
        ink.x = active.offsetLeft + inset
        ink.s = Math.max(active.offsetWidth - inset * 2, 0) / 100
        ink.ready = true
    }
    // ---- The pill. At the top the row is clear over the wash; once the page
    // scrolls a floating pill fades in round it at the same width (shell.css).
    // Nothing moves or changes size.
    const pill = ref(false)

    let queued = false
    const update = () => {
        queued = false
        pill.value = window.scrollY > 8
    }
    const onScroll = () => {
        if (queued) return
        queued = true
        requestAnimationFrame(update)
    }
    const onResize = () => { placeInk() }

    onMounted(() => {
        nextTick(() => { placeInk(); update() })
        // Web fonts change the links' widths once they load.
        document.fonts?.ready.then(() => placeInk())
        window.addEventListener('resize', onResize, { passive: true })
        window.addEventListener('scroll', onScroll, { passive: true })
    })
    watch(() => route.path, () => nextTick(placeInk))

    watch(open, (isOpen) => {
        if (import.meta.client) {
            document.documentElement.style.overflow = isOpen ? 'hidden' : ''
        }
    })

    onUnmounted(() => {
        if (!import.meta.client) return
        document.documentElement.style.overflow = ''
        window.removeEventListener('keydown', onKeydown)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('scroll', onScroll)
    })
</script>
