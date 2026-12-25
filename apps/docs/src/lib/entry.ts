/** The folder and the import of a page: they are the slug, except for `tanstack-router`, the adapter of the page transitions. */
export const entryOf = (slug: string) => (slug === 'tanstack-router' ? 'page-transition-tanstack-router' : slug);
