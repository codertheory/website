<template>
  <!-- The slogan types itself in once, letter by letter, behind a caret; the
       amber underline draws under "Type" as soon as that word is typed. The
       server sends every letter, so it reads without script; with script the
       letters wait hidden (motion.css) until the typing starts. -->
  <h1 id="hero-title" :class="['hero-title', 'typed', { 'is-typing': started, 'is-done': done }]" :aria-label="text">
    <span v-for="(line, l) in LINES" :key="l" class="hero-line" aria-hidden="true">
      <template v-for="part in line" :key="part.from">
        <span v-if="part.scribble" :class="['scribble', { 'is-drawn': typed >= part.from + part.text.length }]">
          <template v-for="(ch, c) in part.text" :key="c">
            <span v-if="typed === part.from + c && started && !done" class="typed-caret" />
            <span :class="['typed-char', { 'is-on': typed > part.from + c }]">{{ ch }}</span>
          </template>
          <ScribbleUnder />
        </span>
        <template v-else>
          <template v-for="(ch, c) in part.text" :key="c">
            <span v-if="typed === part.from + c && started && !done" class="typed-caret" />
            <span :class="['typed-char', { 'is-on': typed > part.from + c }]">{{ ch }}</span>
          </template>
        </template>
      </template>
      <span v-if="l === LINES.length - 1 && typed === total && started && !done" class="typed-caret" />
    </span>
  </h1>
</template>

<script setup lang="ts">
    // Lucas's slogan, as it was; only split up so each letter can arrive.
    type Part = { text: string, from: number, scribble?: boolean }
    const RAW: Array<Array<{ text: string, scribble?: boolean }>> = [
        [{ text: 'Think first.' }],
        [{ text: 'Type', scribble: true }, { text: ' second.' }]
    ]
    let count = 0
    const LINES: Part[][] = RAW.map(line => line.map((p) => {
        const part = { ...p, from: count }
        count += p.text.length
        return part
    }))
    const total = count
    const text = RAW.map(line => line.map(p => p.text).join('')).join(' ')
    // Where the first line ends: a short pause there, as if between thoughts.
    const LINE_BREAK = RAW[0]!.reduce((n, p) => n + p.text.length, 0)

    // Server render and no script: every letter shown (typed = total) and no
    // caret, which only appears once the typing has started.
    const typed = ref(total)
    const started = ref(false)
    const done = ref(false)

    const CHAR_MS = 90
    const PAUSE_MS = 500
    let timer: ReturnType<typeof setTimeout> | undefined

    onMounted(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            started.value = true
            done.value = true
            return
        }
        typed.value = 0
        started.value = true
        const tick = () => {
            typed.value++
            if (typed.value >= total) {
                // Let the caret blink a few times at the end, then go.
                timer = setTimeout(() => { done.value = true }, 1800)
                return
            }
            timer = setTimeout(tick, typed.value === LINE_BREAK ? PAUSE_MS : CHAR_MS)
        }
        // After the masthead settles: a beat before the first key.
        timer = setTimeout(tick, 250)
    })
    onBeforeUnmount(() => clearTimeout(timer))
</script>
