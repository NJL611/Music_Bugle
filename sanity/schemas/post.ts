import { defineField, defineType } from 'sanity'

// Post document: every article, Q&A and review on the site.
// Empty subtitle, tags, categories or genres get filled on publish by the enrich-post function (functions/enrich-post).

export default defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: { type: 'author' },
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'tag' } }],
    }),

    defineField({
      name: 'mainImage',
      title: 'Featured image',
      type: 'image',
      description:
        'The press shot at the top of the article. Drag the hotspot onto the artist so crops keep them in frame.',
      options: {
        hotspot: true,
      },
      // The site's lists filter on mainImage.asset, so a post published without one silently drops off the homepage and sidebars.
      validation: (Rule) =>
        Rule.custom((value: { asset?: unknown } | undefined) =>
          value?.asset ? true : 'Add a featured image. Posts without one are hidden from the homepage, Trending and sidebars.',
        ),
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
        }
      ]
    }),
    // Legacy WordPress URL string. Hidden because editors kept typing press-shot uploads into it —
    // it is a text box, and the origin it points at is gone. Existing values still render.
    defineField({
      name: 'featured_image',
      title: 'Featured Image (legacy WordPress URL)',
      type: 'string',
      readOnly: true,
      hidden: ({ value }) => !value,
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'category' } }],
    }),
    defineField({
      name: 'genres',
      title: 'Genres',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'genre' } }],
      description: 'Up to two. Puts the post on those /genre pages. Filled automatically on publish if left empty.',
      validation: (Rule) => Rule.max(2).unique(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      // unset dates dropped new posts' JSON-LD datePublished and made the site look inactive
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'trendingPriority',
      title: 'Trending priority',
      type: 'number',
      description:
        'Optional. Pin this post on the Trending page — lower number appears higher (1 = top). Leave empty for automatic placement only.',
      validation: (Rule) => Rule.min(1).max(100).integer(),
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'blockContent',
    }),
  ],

  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
    },
    prepare(selection) {
      const { author } = selection
      return { ...selection, subtitle: author && `by ${author}` }
    },
  },
})
