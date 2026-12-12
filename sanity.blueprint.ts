import { defineBlueprint, defineDocumentFunction } from '@sanity/blueprints'

// Deploys the enrich-post Sanity Function, fired when a post with a field it fills is published.
// genres uses !defined, not count == 0: the function writes [] when no genre fits, and that must end the re-triggering.

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'enrich-post',
      timeout: 90,
      event: {
        on: ['publish'],
        filter: `_type == "post" && (!defined(subtitle) || !defined(tags) || count(tags) == 0 || !defined(categories) || count(categories) == 0 || !defined(genres))`,
        projection: `{title, _id, _type, body, subtitle, publishedAt, "tagCount": count(coalesce(tags, [])), "categoryCount": count(coalesce(categories, [])), "hasGenres": defined(genres)}`
      }
    })
  ]
})
