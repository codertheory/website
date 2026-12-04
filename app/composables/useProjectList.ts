// One select-limited projects query shared by the home page, the projects
// index, search and the project prev/next footer. A single key means the
// payload is fetched once and reused between pages, and `.select()` keeps each
// document's parsed markdown body out of it.
export const useProjectList = () =>
    useAsyncData('projects-list', () =>
        queryCollection('projects')
            .order('date', 'DESC')
            .select(
                'path', 'title', 'tag', 'date', 'status', 'statusLabel', 'platforms', 'type',
                'stack', 'icon', 'iconImage', 'iconImageDark', 'iconImageTile', 'links', 'screenshots', 'why'
            )
            .all()
    )
