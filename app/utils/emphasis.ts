// Frontmatter prose marks its emphasis with *asterisks*. Splits a string into
// runs, the odd ones being the emphasised words, so a template can render
// them as <em> without raw HTML.
export const emphasisSegments = (text: string | undefined | null) =>
    (text || '').trim().split('*').map((part, i) => ({ text: part, em: i % 2 === 1 }))
