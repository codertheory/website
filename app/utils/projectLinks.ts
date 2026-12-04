type ProjectLink = { label: string, href: string, kind?: string }
type LinkSource = { links?: ProjectLink[], date?: string }

const isWeb = (href: string) => /^https?:\/\//.test(href)

// The links that leave the site: the project's site, then every store listing
// that is a real address. A closed beta that points at a page here is left to
// the project page.
export const externalLinks = (project: LinkSource): ProjectLink[] => {
    const links = project.links || []
    const site = links.find(l => l.kind === 'site' && isWeb(l.href))
    const stores = links.filter(l => l.kind === 'store' && isWeb(l.href))
    return [...(site ? [site] : []), ...stores]
}

// A compact row shows one door: the store listing when there is one, else the
// site. The rest wait in the row's open state.
export const splitLinks = (project: LinkSource) => {
    const all = externalLinks(project)
    const primary = all.find(l => l.kind === 'store') || all[0]
    return { primary, more: all.filter(l => l !== primary) }
}

export const projectYear = (project: LinkSource): string => {
    const y = new Date(project.date || '').getUTCFullYear()
    return Number.isNaN(y) ? '' : String(y)
}
