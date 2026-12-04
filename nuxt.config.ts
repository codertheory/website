// https://nuxt.com/docs/api/configuration/nuxt-config
import type { ThemeRegistrationRaw } from 'shiki'
import { readdirSync } from 'node:fs'
import { ALL_ICONS } from './app/data/icons'

// One prerendered page per project file, so a new project needs no config change.
const projectRoutes = readdirSync('./content/projects')
    .filter(f => f.endsWith('.md'))
    .map(f => `/projects/${f.slice(0, -3)}`)

const codertheoryDark = {
    name: 'codertheory-dark',
    type: 'dark',
    colors: {
        'editor.background': '#1F1B16',
        'editor.foreground': '#F4ECD7'
    },
    tokenColors: [
        {scope: ['punctuation', 'meta.brace', 'keyword.operator'], settings: {foreground: '#C7BCA1'}},
        {scope: ['keyword', 'storage', 'storage.type', 'storage.modifier'], settings: {foreground: '#F4C669'}},
        {scope: ['entity.name.function', 'support.function'], settings: {foreground: '#F4C669'}},
        {scope: ['entity.name.tag'], settings: {foreground: '#F4C669'}},
        {
            scope: ['entity.name.type', 'entity.name.class', 'support.class', 'support.type'],
            settings: {foreground: '#E8A93D'}
        },
        {scope: ['entity.other.attribute-name'], settings: {foreground: '#E8A93D'}},
        {scope: ['string', 'string.quoted'], settings: {foreground: '#B6E3A8'}},
        {scope: ['constant.numeric', 'constant.language'], settings: {foreground: '#B6E3A8'}},
        {scope: ['variable', 'variable.other', 'meta.property-name'], settings: {foreground: '#F4ECD7'}},
        {scope: ['comment', 'punctuation.definition.comment'], settings: {foreground: '#807762', fontStyle: 'italic'}}
    ]
}

export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',

    // Native view transitions between pages. `true` (not 'always') means Nuxt
    // skips them for visitors who prefer reduced motion; browsers without the
    // API just navigate as before.
    experimental: {viewTransition: true},
    devtools: {enabled: true},

    // Rolesmith took over both of these projects, so old links land on it.
    routeRules: {
        '/projects/job-pipeline': {redirect: {to: '/projects/rolesmith', statusCode: 301}, prerender: false},
        '/projects/interview-helper': {redirect: {to: '/projects/rolesmith', statusCode: 301}, prerender: false},
        // Content-only pages, no live or time-dependent data: built once.
        // The home page (age-dependent "now" strip), /contact, /search, /api
        // and /blog (empty collection, so nothing to crawl) stay dynamic.
        '/projects': {prerender: true},
        '/about': {prerender: true},
        '/now': {prerender: true},
        '/uses': {prerender: true},
        '/privacy': {prerender: true},
        '/terms': {prerender: true}
    },

    runtimeConfig: {
        githubToken: '', // NUXT_GITHUB_TOKEN
        contact: {
            resendApiKey: '', // NUXT_CONTACT_RESEND_API_KEY
            toEmail: '', // NUXT_CONTACT_TO_EMAIL (required in production; the contact form returns 503 without it)
            // Must be on a Resend-verified domain.
            fromEmail: 'contact@codertheory.dev' // NUXT_CONTACT_FROM_EMAIL
        },
        public: {
            githubLogin: 'LucasCoderT', // NUXT_PUBLIC_GITHUB_LOGIN
            siteUrl: 'https://codertheory.dev', // NUXT_PUBLIC_SITE_URL
            siteName: 'codertheory',
            siteDescription: 'Software, writing, and the ideas behind them. By Lucas.',
            siteAuthor: 'Lucas',
            defaultOgImage: '/icon-512.png',
            twitterHandle: '@codertheory',
            // Analytics stays off entirely unless this is set at deploy time.
            posthogKey: '', // NUXT_PUBLIC_POSTHOG_KEY
            posthogHost: 'https://us.i.posthog.com' // NUXT_PUBLIC_POSTHOG_HOST
        }
    },

    nitro: {
        // Write about.html, not about/index.html: Cloudflare static assets
        // redirect /about to /about/ for a folder index, which would point
        // every canonical (no trailing slash) at a redirect.
        prerender: {routes: projectRoutes, autoSubfolderIndex: false},
        experimental: {
            tasks: true
        },
        scheduledTasks: {
            // Refresh every stat source every 6 hours.
            // Cloudflare Workers maps this onto the `scheduled()` handler automatically.
            '0 */6 * * *': ['stats:refresh']
        },
        storage: {
            // Production: Cloudflare KV binding named STATS (configured below).
            stats: {
                driver: 'cloudflareKVBinding',
                binding: 'STATS'
            }
        },
        devStorage: {
            // Local dev: keep stat records on disk so we can iterate without KV.
            stats: {
                driver: 'fs',
                base: './.data/stats'
            }
        },
        cloudflare: {
            // Cloudflare-specific config (name, KV bindings, cron triggers) lives in
            // the root `wrangler.jsonc` so Cloudflare's git integration can read it.
            // Nitro reads that file at build time and merges it into the generated
            // `.output/server/wrangler.json`.
            deployConfig: true,
            nodeCompat: true
        }
    },

    modules: [
        '@nuxt/content',
        '@nuxt/eslint',
        '@nuxt/fonts',
        // '@nuxt/hints', // disabled: birpc timeout on hydration-mismatch reporting crashes dev server (1.1.1)
        '@nuxt/icon',
        '@nuxt/image',
        '@nuxtjs/turnstile',
        '@nuxtjs/sitemap'
    ],

    site: {
        // Read by @nuxtjs/sitemap for absolute URLs. Kept in step with
        // runtimeConfig.public.siteUrl, which useSiteSeo uses for canonicals.
        url: 'https://codertheory.dev',
        name: 'codertheory'
    },

    sitemap: {
        // Legal pages exist for the contact form, not for search results.
        exclude: ['/privacy', '/terms', '/search'],
        defaults: {changefreq: 'weekly', priority: 0.7},
        // Project and post routes come from content files, not app/pages.
        sources: ['/api/__sitemap__/urls']
    },

    turnstile: {
        siteKey: '' // NUXT_PUBLIC_TURNSTILE_SITE_KEY (secret: NUXT_TURNSTILE_SECRET_KEY)
    },

    $development: {
        // Cloudflare's public Turnstile test keys: widget renders and always passes.
        turnstile: {siteKey: '1x00000000000000000000AA'},
        runtimeConfig: {
            turnstile: {secretKey: '1x0000000000000000000000000000000AA'}
        }
    },

    // Icons are bundled at build time from the two @iconify-json sets in
    // devDependencies. The server bundle is off so the full sets never ship
    // inside the Worker; the client bundle carries exactly ALL_ICONS, which
    // also serves server rendering, and the remote provider is never asked.
    icon: {
        serverBundle: false,
        provider: 'none',
        clientBundle: {
            icons: ALL_ICONS,
            scan: false,
            sizeLimitKb: 64
        }
    },

    content: {
        // Pinned to the D1 binding in wrangler.jsonc. Local dev keeps using
        // Content's own sqlite file.
        database: {type: 'd1', bindingName: 'DB'},
        build: {
            markdown: {
                // Links to other sites in markdown open in a new tab, like the
                // ones in components (2026-12-02).
                rehypePlugins: {
                    'rehype-external-links': {
                        options: {target: '_blank', rel: ['nofollow', 'noopener']}
                    }
                },
                highlight: {
                    // A VS Code style theme (`tokenColors`); Shiki accepts it but its
                    // raw type only declares the older `settings` spelling.
                    theme: {default: codertheoryDark as unknown as ThemeRegistrationRaw},
                    langs: ['ts', 'tsx', 'js', 'jsx', 'vue', 'css', 'html', 'json', 'bash', 'shell', 'swift', 'python', 'go', 'rust', 'yaml', 'md', 'sql']
                }
            }
        }
    },

    css: [
        '~/assets/css/tokens.css',
        '~/assets/css/base.css',
        '~/assets/css/shell.css',
        '~/assets/css/components.css',
        '~/assets/css/home.css',
        '~/assets/css/projects.css',
        '~/assets/css/blog.css',
        '~/assets/css/pages.css',
        '~/assets/css/empty-states.css',
        '~/assets/css/motion.css'
    ],

    fonts: {
        // Every family here is referenced only through a CSS custom property
        // (--f-display and friends in tokens.css). @nuxt/fonts scans for literal
        // `font-family:` declarations, so without this it found nothing to
        // resolve and shipped zero @font-face rules, silently falling back to
        // Iowan Old Style / Times New Roman for every visitor.
        experimental: {processCSSVariables: true},
        families: [
            // Hack Nerd Font Mono for headings and UI, IBM Plex Sans for
            // reading copy. Both self-hosted: their @font-face rules are in
            // tokens.css, so @nuxt/fonts must not fetch them.
            {name: 'Hack Nerd Font Mono', provider: 'none'},
            {name: 'IBM Plex Sans', provider: 'none'}
        ]
    },

    app: {
        head: {
            htmlAttrs: {lang: 'en'},
            titleTemplate: '%s',
            link: [
                {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
                {rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icon-32.png'},
                {rel: 'icon', type: 'image/png', sizes: '16x16', href: '/icon-16.png'},
                {rel: 'apple-touch-icon', href: '/apple-touch-icon.png'},
                {rel: 'manifest', href: '/site.webmanifest'},
                // The faces every page sets text in, fetched with the HTML
                // rather than after the CSS, so the mono swap lands sooner.
                {rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/hack-nerd-mono-regular.woff2', crossorigin: ''},
                {rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/hack-nerd-mono-bold.woff2', crossorigin: ''},
                {rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/ibm-plex-sans-400-normal.woff2', crossorigin: ''},
            ],
            meta: [
                {name: 'theme-color', content: '#F4C669', media: '(prefers-color-scheme: light)'},
                {name: 'theme-color', content: '#1A1C20', media: '(prefers-color-scheme: dark)'},
                // Browsers take the first theme-color whose media matches, so the
                // two above still drive the address bar. Discord ignores media
                // entirely and takes the last one in the document, and was
                // therefore accenting every embed with the near-black ink colour.
                // This unconditional brand amber sits last so the embed bar is
                // amber, and acts as the no-preference fallback for browsers.
                {name: 'theme-color', content: '#F4C669'}
            ],
            script: [
                {
                    innerHTML: "(function(){document.documentElement.classList.add('js');try{var s=localStorage.getItem('theme');var p=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=s||(p?'dark':'light');document.documentElement.setAttribute('data-theme', t);document.documentElement.classList.toggle('dark', t==='dark');}catch(e){}})();",
                    tagPosition: 'head'
                }
            ]
        }
    }
})