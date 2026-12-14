// ./sanity/lib/queries.ts

import { groq } from "next-sanity";

// Curated and recommended lists skip posts with no Sanity image: ~95 WordPress imports lost theirs for good.
// Archives still list every post, imageless ones last, so those articles keep their internal links.
const HAS_IMAGE = groq`defined(mainImage.asset)`;

// Full post data with complete body
export const POSTS_QUERY = groq`
  *[_type == "post" && defined(slug)] | order(coalesce(publishedAt, _createdAt) desc) [0...100] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    featured_image,
    mainImage {
      asset-> {
        _id,
        _ref,
        url,
        metadata
      },
      hotspot,
      crop,
      alt
    },
    "author": author->{
      name,
      _id,
      "slug": slug.current
    },
    body,
    "categories": coalesce(categories[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "tags": coalesce(tags[]->{
      title,
      _id,
      "slug": slug.current,
      description
    }, []),
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;

// Preview data with truncated body for lists/grids
export const POSTS_PREVIEW_QUERY = groq`
  *[_type == "post" && defined(slug) && ${HAS_IMAGE}] | order(coalesce(publishedAt, _createdAt) desc) [0...100] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    featured_image,
    mainImage {
      asset-> {
        _id,
        _ref,
        url,
        metadata
      },
      hotspot,
      crop,
      alt
    },
    "author": author->{
      name,
      _id,
      "slug": slug.current
    },
    // 3 blocks, not 1: migrated posts open with a "By …" byline paragraph that getPostExcerpt skips.
    "body": body[0...3],
    "categories": coalesce(categories[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "tags": coalesce(tags[]->{
      title,
      _id,
      "slug": slug.current,
      description
    }, []),
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;

export const POST_QUERY = groq`
  *[_type == "post" && slug.current == $slug][0]{
    _id,
    title,
    subtitle,
    "slug": slug.current,
    featured_image,
    mainImage {
      asset-> {
        _id,
        _ref,
        url,
        metadata
      },
      hotspot,
      crop,
      alt,
      "credit": asset->creditLine
    },
    "author": author->{
      name,
      _id,
      "slug": slug.current,
      bio,
      image
    },
    "body": body[]{
      ...,
      _type == "image" => {
        ...,
        "alt": coalesce(alt, asset->altText, asset->description),
        "credit": asset->creditLine
      },
      _type == "block" => {
        markDefs[]{
          ...,
          _type == "internalLink" => {"slug": reference->slug.current}
        }
      }
    },
    "categories": coalesce(categories[]->{
      title,
      _id,
      "slug": slug.current,
      description
    }, []),
    "tags": coalesce(tags[]->{
      title,
      _id,
      "slug": slug.current,
      description
    }, []),
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;


export const SEARCH_QUERY = groq`
  *[_type == "post" && defined(slug) && (
    title match $search || 
    subtitle match $search ||
    categories[]->title match $search ||
    tags[]->title match $search
  )] | order(coalesce(publishedAt, _createdAt) desc) [0...30] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    featured_image,
    mainImage {
      asset-> {
        _id,
        _ref,
        url,
        metadata
      },
      hotspot,
      crop,
      alt
    },
    "author": author->{
      name,
      _id,
      "slug": slug.current
    },
    "body": body[0...1],
    "categories": coalesce(categories[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "tags": coalesce(tags[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;

// Tag-related queries
export const TAG_QUERY = groq`
  *[_type == "tag" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    description,
    "postCount": count(*[_type == "post" && defined(slug) && references(^._id)])
  }
`;

export const POSTS_BY_TAG_QUERY = groq`
  *[_type == "post" && defined(slug) && references(*[_type == "tag" && slug.current == $slug]._id)] | order(${HAS_IMAGE} desc, coalesce(publishedAt, _createdAt) desc) [$start...$end] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    featured_image,
    mainImage {
      asset-> {
        _id,
        _ref,
        url,
        metadata
      },
      hotspot,
      crop,
      alt
    },
    "author": author->{
      name,
      _id,
      "slug": slug.current
    },
    "body": body[0...1],
    "categories": coalesce(categories[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "tags": coalesce(tags[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;

export const ALL_TAGS_QUERY = groq`
  *[_type == "tag" && defined(slug)] | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    description
  }
`;

// Category-related queries
export const CATEGORY_QUERY = groq`
  *[_type == "category" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    description,
    "postCount": count(*[_type == "post" && defined(slug) && references(^._id)]),
    "latestAt": *[_type == "post" && defined(slug) && references(^._id)] | order(coalesce(publishedAt, _createdAt) desc)[0]{"at": coalesce(publishedAt, _createdAt)}.at
  }
`;

export const POSTS_BY_CATEGORY_QUERY = groq`
  *[_type == "post" && defined(slug) && references(*[_type == "category" && slug.current == $slug]._id)] | order(${HAS_IMAGE} desc, coalesce(publishedAt, _createdAt) desc) [$start...$end] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    featured_image,
    mainImage {
      asset-> {
        _id,
        _ref,
        url,
        metadata
      },
      hotspot,
      crop,
      alt
    },
    "author": author->{
      name,
      _id,
      "slug": slug.current
    },
    "body": body[0...1],
    "categories": coalesce(categories[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "tags": coalesce(tags[]->{
      title,
      _id,
      "slug": slug.current
    }, []),
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;

export const ALL_CATEGORIES_QUERY = groq`
  *[_type == "category" && defined(slug) && slug.current != "trending"
    && count(*[_type == "post" && !(_id in path("drafts.**")) && references(^._id)]) > 0] | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    description,
    "postCount": count(*[_type == "post" && !(_id in path("drafts.**")) && references(^._id)]),
    "latestAt": *[_type == "post" && !(_id in path("drafts.**")) && references(^._id)] | order(coalesce(publishedAt, _createdAt) desc)[0]{"at": coalesce(publishedAt, _createdAt)}.at
  }
`;

export const SITEMAP_AUTHORS_QUERY = groq`
  *[_type == "author" && defined(slug)]{
    "slug": slug.current,
    "postCount": count(*[_type == "post" && !(_id in path("drafts.**")) && references(^._id)])
  }
`;

const POST_FEED_FIELDS = groq`
  _id,
  title,
  subtitle,
  "slug": slug.current,
  featured_image,
  trendingPriority,
  mainImage {
    asset-> {
      _id,
      _ref,
      url,
      metadata
    },
    hotspot,
    crop,
    alt
  },
  "author": author->{
    name,
    _id,
    "slug": slug.current
  },
  "body": body[0...1],
  "categories": coalesce(categories[]->{
    title,
    _id,
    "slug": slug.current
  }, []),
  "tags": coalesce(tags[]->{
    title,
    _id,
    "slug": slug.current
  }, []),
  // WordPress imports carry publishedAt; Studio-authored posts only have Sanity's _createdAt.
  "publishedAt": coalesce(publishedAt, _createdAt),
  _updatedAt
`;

export const TRENDING_PAGE_QUERY = groq`
  *[_type == "trendingPage" && _id == "trendingPage"][0]{
    title,
    description,
    autoFillDays,
    autoFillLimit,
    "featuredPosts": featuredPosts[defined(@->mainImage.asset)]-> { ${POST_FEED_FIELDS} }
  }
`;

export const TRENDING_PRIORITY_POSTS_QUERY = groq`
  *[_type == "post" && defined(slug) && defined(trendingPriority) && ${HAS_IMAGE}] | order(trendingPriority asc) {
    ${POST_FEED_FIELDS}
  }
`;

export const TRENDING_AUTO_POSTS_QUERY = groq`
  *[
    _type == "post" &&
    defined(slug) &&
    ${HAS_IMAGE} &&
    coalesce(publishedAt, _createdAt) >= $cutoff &&
    !(_id in $excludeIds)
  ] | order(coalesce(publishedAt, _createdAt) desc) [0...$limit] {
    ${POST_FEED_FIELDS}
  }
`;

export const POPULAR_PAGE_QUERY = groq`
  *[_type == "popularPage" && _id == "popularPage"][0]{
    title,
    description,
    autoFillDays,
    autoFillLimit,
    "featuredPosts": featuredPosts[defined(@->mainImage.asset)]-> { ${POST_FEED_FIELDS} }
  }
`;

export const AUTHOR_QUERY = groq`
  *[_type == "author" && slug.current == $slug][0]{
    _id,
    name,
    "slug": slug.current,
    bio,
    image,
    "postCount": count(*[_type == "post" && defined(slug) && references(^._id)])
  }
`;

export const POSTS_BY_AUTHOR_QUERY = groq`
  *[_type == "post" && defined(slug) && references(*[_type == "author" && slug.current == $slug]._id)] | order(${HAS_IMAGE} desc, coalesce(publishedAt, _createdAt) desc) [$start...$end] {
    ${POST_FEED_FIELDS}
  }
`;

// Genre hubs (/genre/*). Posts join a genre through post.genres; the genre doc holds only the editorial bits.
const GENRE_STATS = groq`
  "postCount": count(*[_type == "post" && defined(slug) && references(^._id)]),
  "latestAt": *[_type == "post" && defined(slug) && references(^._id)] | order(coalesce(publishedAt, _createdAt) desc)[0]{"at": coalesce(publishedAt, _createdAt)}.at
`;

// Featured falls back to the genre's newest post with an image, so the header never renders without a card.
export const GENRE_QUERY = groq`
  *[_type == "genre" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    intro,
    ${GENRE_STATS},
    "featured": coalesce(
      featured->{ ${POST_FEED_FIELDS} },
      *[_type == "post" && defined(slug) && ${HAS_IMAGE} && references(^._id)] | order(coalesce(publishedAt, _createdAt) desc)[0]{ ${POST_FEED_FIELDS} }
    ),
    "picks": picks[defined(@->slug)]->{ ${POST_FEED_FIELDS} },
    "neighbors": neighbors[defined(@->slug)]->{ title, "slug": slug.current }
  }
`;

export const POSTS_BY_GENRE_QUERY = groq`
  *[_type == "post" && defined(slug) && references(*[_type == "genre" && slug.current == $slug]._id)] | order(${HAS_IMAGE} desc, coalesce(publishedAt, _createdAt) desc) [$start...$end] {
    ${POST_FEED_FIELDS}
  }
`;

// Titles only: the A–Z artist list parses names out of them.
export const GENRE_TITLES_QUERY = groq`
  *[_type == "post" && defined(slug) && references(*[_type == "genre" && slug.current == $slug]._id)] | order(coalesce(publishedAt, _createdAt) desc) {
    title,
    "slug": slug.current
  }
`;

// Genre bar, /genre index and sitemap.
export const ALL_GENRES_QUERY = groq`
  *[_type == "genre" && defined(slug)] | order(order asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    intro,
    ${GENRE_STATS}
  }
`;

// Only what a card needs, not POST_FEED_FIELDS: the Sanity CDN quota is tight.
const GENRE_CARD_FIELDS = groq`_id, title, "slug": slug.current, mainImage { asset, hotspot, crop }`;

// /genre index only: ALL_GENRES_QUERY plus card images, kept apart so the hubs and sitemap don't fetch 72 posts.
export const GENRE_INDEX_QUERY = groq`
  *[_type == "genre" && defined(slug)] | order(order asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    intro,
    ${GENRE_STATS},
    "featured": featured->{ ${GENRE_CARD_FIELDS} },
    "candidates": *[
      _type == "post" && defined(slug) && ${HAS_IMAGE} && references(^._id) &&
      !string::startsWith(title, "Test Pressing") && !string::startsWith(title, "Bugle Blotter")
    ] | order(coalesce(publishedAt, _createdAt) desc)[0...8]{ ${GENRE_CARD_FIELDS} }
  }
`;

// Article sidebar (Related, Trending) and "More like this" in one request; fetchArticleSuggestions dedupes.
// Related ranks by shared tags, then shared category, then date; small slices keep the RSC payload light.
export const ARTICLE_SUGGESTIONS_QUERY = groq`{
  "related": *[_type == "post" && defined(slug) && ${HAS_IMAGE} && _id != $id && (references($tagIds) || references($categoryIds))]
    | order(count(tags[_ref in $tagIds]) desc, count(categories[_ref in $categoryIds]) desc, coalesce(publishedAt, _createdAt) desc)
    [0...8] { ${POST_FEED_FIELDS} },
  "pinned": *[_type == "post" && defined(slug) && defined(trendingPriority) && ${HAS_IMAGE}] | order(trendingPriority asc) [0...8] { ${POST_FEED_FIELDS} },
  "featured": *[_id == "trendingPage"][0].featuredPosts[defined(@->mainImage.asset)]-> { ${POST_FEED_FIELDS} },
  "latest": *[_type == "post" && defined(slug) && ${HAS_IMAGE}] | order(coalesce(publishedAt, _createdAt) desc) [0...12] { ${POST_FEED_FIELDS} }
}`;

// Footer's "The latest" on pages that don't already have the newest posts. Same filter as "latest" above, footer fields only.
export const FOOTER_LATEST_QUERY = groq`
  *[_type == "post" && defined(slug) && ${HAS_IMAGE}] | order(coalesce(publishedAt, _createdAt) desc) [0...3] {
    _id,
    title,
    "slug": slug.current,
    "publishedAt": coalesce(publishedAt, _createdAt),
    "categories": categories[0...1]->{ title }
  }
`;

// Slug-only projections for build/SEO surfaces that need every post but none of its content.
export const POST_SLUGS_QUERY = groq`
  *[_type == "post" && defined(slug)]{ "slug": slug.current }
`;

export const SITEMAP_POSTS_QUERY = groq`
  *[_type == "post" && defined(slug)] | order(coalesce(publishedAt, _createdAt) desc) {
    "slug": slug.current,
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt
  }
`;

// Imageless posts are left out: Flipboard and feed readers would render them as logo tiles.
export const RSS_POSTS_QUERY = groq`
  *[_type == "post" && defined(slug) && defined(mainImage.asset)] | order(coalesce(publishedAt, _createdAt) desc) [0...50] {
    title,
    subtitle,
    "slug": slug.current,
    mainImage,
    "body": body[]{
      ...,
      _type == "image" => {
        ...,
        "alt": coalesce(alt, asset->altText, asset->description),
        "credit": asset->creditLine
      },
      _type == "block" => {
        markDefs[]{
          ...,
          _type == "internalLink" => {"slug": reference->slug.current}
        }
      }
    },
    "author": author->name,
    "categories": coalesce(categories[]->title, []),
    "publishedAt": coalesce(publishedAt, _createdAt)
  }
`;
