<template>
  <div class="page">
    <section class="wrap page-head">
      <h1>
        Send me a note. I read everything.
      </h1>
      <!-- Shown to visitors who arrive from the "Looking for work" status on the homepage. -->
      <!-- Shown to visitors who arrive from the "Android beta" button on Mangasteen. -->
      <p v-if="isAndroid" class="page-lede">
        The Android version is a closed test on Google Play. Send me the email of the Google account on your phone and I'll add you to the testers list.
      </p>
      <p v-else-if="isRole" class="page-lede">
        If you have a role in mind, tell me a bit about it and the stack. I usually reply within a day or two.
      </p>
      <p v-else class="page-lede">
        Mentoring questions, project feedback, bug reports, or just hello. All welcome, and I usually reply within a day or two.
      </p>
    </section>

    <section class="wrap contact-body">
      <div class="contact-grid">
        <div v-if="status === 'sent'" class="card contact-form contact-sent" role="status">
          <p class="contact-sent-h">{{ buttonLabel }}</p>
          <button class="arrow-link" type="button" @click="status = 'idle'">
            Send message <ArrowRight />
          </button>
        </div>
        <form v-else class="card contact-form" @submit.prevent="onSubmit">
          <label>
            Your name
            <input v-model="form.name" type="text" name="name" autocomplete="name" required placeholder="John Doe">
          </label>
          <label>
            Email
            <input v-model="form.email" type="email" name="email" autocomplete="email" required placeholder="john@example.com">
          </label>
          <label>
            What's this about?
            <select v-model="form.topic" name="topic" required>
              <option value="" disabled>Pick one…</option>
              <option>{{ ROLE_TOPIC }}</option>
              <option>{{ ANDROID_TOPIC }}</option>
              <option>Mentoring / pairing</option>
              <option>A project of yours</option>
              <option>Bug or feature request</option>
              <option>Just saying hi</option>
            </select>
          </label>
          <label>
            Your message
            <textarea v-model="form.message" name="message" required placeholder="Tell me what's on your mind…" />
          </label>
          <NuxtTurnstile v-if="spamCheckReady" ref="turnstile" v-model="token" :class="['form-turnstile', { 'is-asking': checkAsks }]" :options="turnstileOptions" />
          <p v-else class="form-unavailable">
            The form is off while its spam check is being reconfigured. Email me at
            <a href="mailto:support@codertheory.dev">support@codertheory.dev</a> and it reaches the same inbox.
          </p>
          <div class="form-foot">
            <button
              class="btn btn--primary"
              type="submit"
              :disabled="status === 'sending' || !spamCheckReady"
            >
              {{ buttonLabel }} <ArrowRight />
            </button>
            <a class="form-hint" href="mailto:support@codertheory.dev">or email me directly</a>
          </div>
          <!-- Shown with the email link above, not instead of it: a failed send is when it is needed. -->
          <p v-if="status === 'error'" class="form-hint form-hint--error" role="alert">{{ error }}</p>
        </form>

        <div class="card contact-aside">
          <h2 class="contact-aside-h">Other ways to reach me</h2>
          <p>Email is fastest. Everything else I check, but slower.</p>
          <div class="channels">
            <a class="ch" href="mailto:support@codertheory.dev">
              <span class="ic"><TechIcon :icon="UI_ICONS.mail" /></span>
              <div class="body">
                <div class="t">support@codertheory.dev</div>
                <div class="s">usually replies within 48h</div>
              </div>
              <ExternalIcon />
            </a>
            <a class="ch" href="https://github.com/codertheory" target="_blank" rel="noopener">
              <span class="ic"><TechIcon :icon="UI_ICONS.github" /></span>
              <div class="body">
                <div class="t">github.com/codertheory</div>
                <div class="s">code, issues, discussions</div>
              </div>
              <ExternalIcon />
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
    import { UI_ICONS } from '~/data/icons'

    // The contact API rejects any submission without a Turnstile token, so with no
    // site key configured the form can only ever return a 400 that blames the
    // sender. Better to say so and point at the inbox that still works.
    const runtimeConfig = useRuntimeConfig()
    const spamCheckReady = computed(() => Boolean(runtimeConfig.public.turnstile?.siteKey))

    // The homepage status link arrives as /contact?topic=role.
    const ROLE_TOPIC = 'A job or role'
    const route = useRoute()
    // Mangasteen's "Android beta" button arrives as /contact?topic=android.
    const ANDROID_TOPIC = 'Joining the Mangasteen Android beta'
    const isRole = computed(() => route.query.topic === 'role')
    const isAndroid = computed(() => route.query.topic === 'android')
    const initialTopic = isRole.value ? ROLE_TOPIC : isAndroid.value ? ANDROID_TOPIC : ''
    const form = reactive({name: '', email: '', topic: initialTopic, message: ''})
    const token = ref('')
    // Interaction-only: the widget stays out of the layout unless Cloudflare
    // needs the visitor to do something, which is when it takes its space.
    const checkAsks = ref(false)
    const turnstileOptions = {
        'appearance': 'interaction-only',
        'before-interactive-callback': () => { checkAsks.value = true },
        'after-interactive-callback': () => { checkAsks.value = false }
    }
    const turnstile = ref<{reset: () => void}>()
    const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
    const error = ref('')

    const buttonLabel = computed(() => ({
        idle: 'Send message',
        sending: 'Sending…',
        sent: 'Sent, thanks',
        error: 'Send message'
    }[status.value]))

    const onSubmit = async () => {
        if (status.value === 'sending') return
        status.value = 'sending'
        try {
            await $fetch('/api/contact', {
                method: 'POST',
                body: {...form, token: token.value}
            })
            status.value = 'sent'
            Object.assign(form, {name: '', email: '', topic: '', message: ''})
        } catch (e) {
            status.value = 'error'
            const err = e as {data?: {statusMessage?: string}, statusMessage?: string}
            error.value = err.data?.statusMessage ?? err.statusMessage
                ?? 'something went wrong, try emailing me directly'
        } finally {
            turnstile.value?.reset()
        }
    }

    useSiteSeo({
        title: 'Contact',
        description: 'Mentoring questions, project feedback, bug reports, or just hello. Lucas usually replies within a day or two.'
    })
</script>
