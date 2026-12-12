import type { SanityClient } from '@sanity/client'

// Genre options for enrich-post, read from the published genre docs: their intros double as the prompt's descriptions.
// Gemini can only answer with these slugs (response-schema enum), and its picks are filtered back against them.

export const MAX_GENRES = 2

export interface GenreOption {
  _id: string
  slug: string
  title: string
  intro: string
}

export async function fetchGenreOptions(client: SanityClient): Promise<GenreOption[]> {
  const genres = await client.fetch<Array<{ _id: string; slug?: string; title?: string; intro?: string }>>(
    '*[_type == "genre" && defined(slug) && !(_id in path("drafts.**"))] | order(order asc){_id, "slug": slug.current, title, intro}',
  )
  return genres
    .filter((g): g is { _id: string; slug: string; title: string; intro?: string } => typeof g.slug === 'string' && typeof g.title === 'string')
    .map((g) => ({ _id: g._id, slug: g.slug, title: g.title, intro: g.intro ?? '' }))
}

export function buildGenrePromptSection(options: GenreOption[]): string {
  return `GENRE_OPTIONS:\n${JSON.stringify(options.map(({ slug, title, intro }) => ({ slug, title, description: intro })))}`
}

export function genresResponseSchema(options: GenreOption[]) {
  return { type: 'array', maxItems: MAX_GENRES, items: { type: 'string', enum: options.map((o) => o.slug) } }
}

export function pickGenres(value: unknown, options: GenreOption[]): GenreOption[] {
  if (!Array.isArray(value)) return []
  const bySlug = new Map(options.map((o) => [o.slug, o]))
  const picked = [...new Set(value)]
    .map((slug) => (typeof slug === 'string' ? bySlug.get(slug) : undefined))
    .filter((g): g is GenreOption => Boolean(g))
  return picked.slice(0, MAX_GENRES)
}

// An empty list is still written: a defined `genres` is what stops the blueprint filter firing on every publish.
export function genreRefs(genres: GenreOption[]) {
  return genres.map((g) => ({ _key: g.slug, _type: 'reference', _ref: g._id }))
}

export const GENRE_RULES = `GENRE RULES:
- "genres": zero to two slugs from GENRE_OPTIONS for the music of the artist the post covers, best fit first.
- Return an empty list when the post is not about an artist's music (a label, festival, venue or industry news) or no option fits.`
