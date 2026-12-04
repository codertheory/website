import { queryCollection } from '@nuxt/content/server'

// /blog is a real page, so the sitemap module lists it on its own. While the
// news collection is empty the page is noindex, so keep it out of the sitemap
// too. The entry comes back by itself once a post exists.
export default defineNitroPlugin((nitroApp) => {
    nitroApp.hooks.hook('sitemap:resolved', async (ctx) => {
        const hasPosts = (await queryCollection(ctx.event, 'news').select('path').first()) !== null
        if (hasPosts) return
        ctx.urls = ctx.urls.filter((u) => {
            const loc = typeof u === 'string' ? u : u.loc
            return loc.replace(/^https?:\/\/[^/]+/, '').replace(/\/+$/, '') !== '/blog'
        })
    })
})
