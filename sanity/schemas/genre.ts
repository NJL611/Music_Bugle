import { defineField, defineType } from 'sanity'
import { StackIcon } from '@sanity/icons/Stack'

// Genre hub at /genre/<slug>: intro, featured story, "Start here" picks and neighbor links.
// Posts point here through post.genres (max 2), filled by seedGenres.js and enrich-post.

export default defineType({
  name: 'genre',
  title: 'Genre',
  type: 'document',
  icon: StackIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required().min(2).max(80),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'The page lives at /genre/<slug>. Changing it breaks existing links.',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 3,
      description:
        'Shown under the heading on page 1 and used as the meta description. enrich-post also reads it to decide which posts belong here.',
    }),
    defineField({
      name: 'featured',
      title: 'Featured story',
      type: 'reference',
      to: [{ type: 'post' }],
      description: 'The big card in the header. Leave empty to use the newest post in this genre.',
    }),
    defineField({
      name: 'picks',
      title: 'Start here',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'post' }] }],
      description: 'Three posts to hand a new reader. The section is hidden until all three are set.',
      validation: (Rule) => Rule.max(3).unique(),
    }),
    defineField({
      name: 'neighbors',
      title: 'Neighboring genres',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'genre' }] }],
      validation: (Rule) => Rule.max(4).unique(),
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description: 'Position in the genre bar and on /genre, lowest first.',
      validation: (Rule) => Rule.integer().min(0),
    }),
  ],
  preview: {
    select: { title: 'title', order: 'order', media: 'featured.mainImage' },
    prepare({ title, order, media }) {
      return { title: title || 'Untitled genre', subtitle: order != null ? `Order ${order}` : undefined, media }
    },
  },
  orderings: [
    { title: 'Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
  ],
})
