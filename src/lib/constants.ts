// Site-wide constants: env-driven flags (ads, analytics, site mode), nav, layout counts, image sizes.
// *_IMAGE_SIZES must describe the slot's real rendered width, or next/image picks too small a file.

export const SITE_URL = process.env.SITE_URL || 'https://themusicbugle.com';
export const GOOGLE_ANALYTICS_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || '';
export const GOOGLE_TAG_MANAGER_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID || '';
export const SHOW_ADS = process.env.NEXT_PUBLIC_SHOW_ADS === 'true';
export const ADSENSE_PUBLISHER_ID = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '';
// Default ad unit slot ID (from the AdSense dashboard). Responsive units won't fill without one.
export const ADSENSE_AD_SLOT = process.env.NEXT_PUBLIC_ADSENSE_AD_SLOT || '';


// 'showcase' fits the current all-originals corpus (~750 Q&As, news categories empty).
// Set NEXT_PUBLIC_SITE_MODE=full once the archive returns and category sections can fill again.
export const SHOWCASE_MODE = process.env.NEXT_PUBLIC_SITE_MODE !== 'full';

export const NAV_ITEMS = SHOWCASE_MODE
    ? [
          { label: 'Q&A', link: '/category/q-and-a' },
          { label: 'News', link: '/category/news' },
          { label: 'Album Reviews', link: '/category/album-reviews' },
          { label: 'Genres', link: '/genre' },
          { label: 'Trending', link: '/trending' },
          { label: 'Popular', link: '/popular' },
          { label: 'About', link: '/about' },
      ]
    : [
          { label: 'News', link: '/category/news' },
          { label: 'Q&A', link: '/category/q-and-a' },
          { label: 'Songs', link: '/category/songs' },
          { label: 'Music Videos', link: '/category/music-videos' },
          { label: 'Upcoming Releases', link: '/category/upcoming-releases' },
          { label: 'Tours', link: '/category/tours' },
      ];

// The header's genre bar is on every page, so it reads this list instead of spending a Sanity request per page render.
// Keep slugs, titles and order in step with the genre documents (sanity/scripts/seedGenres.js).
export const GENRE_NAV_ITEMS = [
    { slug: 'indie-alt-rock', label: 'Indie & Alt Rock' },
    { slug: 'punk-emo', label: 'Punk & Emo' },
    { slug: 'rock', label: 'Rock' },
    { slug: 'singer-songwriter', label: 'Singer-Songwriter' },
    { slug: 'pop', label: 'Pop' },
    { slug: 'rnb-soul-hiphop', label: 'R&B, Soul & Hip-Hop' },
    { slug: 'folk', label: 'Folk' },
    { slug: 'metal', label: 'Metal' },
    { slug: 'electronic', label: 'Electronic' },
];

/** Static date shown on legal pages — update when policy text changes. */
export const LEGAL_LAST_UPDATED = 'November 9, 2026';

// Reader payments are off until AdSense approval: /support, /refund, /payment-success and the payment API 404,
// and every link to them is hidden. Flip to true to bring them back (check the Stripe keys first).
export const SUPPORT_PAYMENTS_ENABLED = false;

export const STRIPE_PUBLISHABLE_KEY =
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY ||
    '';

export const FOOTER_COMPANY_ITEMS = [
    { label: 'About', link: '/about' },
    { label: 'Contact us', link: '/contact' },
    ...(SUPPORT_PAYMENTS_ENABLED ? [{ label: 'Support Us', link: '/support' }] : []),
    { label: 'Cookie Preferences', link: '/consent-preferences' },
];

/** Profile links for footer/contact and Organization JSON-LD sameAs. Only list accounts that exist. */
export const SOCIAL_LINKS = [
    { label: 'Facebook', href: 'https://www.facebook.com/TheMusicBugle/' },
    { label: 'Instagram', href: 'https://www.instagram.com/the_music_bugle/' },
];

export const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'info@themusicbugle.com';

// --- Image Sizes ---
export const GRID_IMAGE_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1536px) 25vw, 300px";
export const HERO_IMAGE_SIZES = "(max-width: 768px) 100vw, 50vw";
export const SIDEBAR_IMAGE_SIZES = "(max-width: 640px) 45vw, 124px";
export const SIDEBAR_LIST_IMAGE_SIZES = "(max-width: 1024px) 100vw, 25vw";
export const FEATURE_IMAGE_SIZES = "(max-width: 768px) 100vw, 800px";

// --- Regex ---
export const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)\/.+$/;
// ?si= tracking params on YouTube "Share" links used to be swallowed into the captured id.
// v= may follow other params (watch?time_continue=5&v=…); those links rendered as bare text.
export const YOUTUBE_ID_REGEX = /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
// Share links from non-US apps carry an /intl-xx/ segment; [1] is the kind, [2] the id.
export const SPOTIFY_ID_REGEX = /open\.spotify\.com\/(?:intl-[a-zA-Z-]+\/)?(?:embed\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{22})/;

// --- Homepage Counts ---
export const HOMEPAGE_COUNTS = {
    LEAD: 1,
    SECONDARY: 3,
    HEADLINES: 3,
    SIDEBAR: 3,
    NEW_RELEASES: 4,
    EDITORS_LARGE: 3,
    EDITORS_SMALL: 9,
    LATEST_NEWS: 12,
    BOTTOM_SECTION: 6,
    MUST_WATCH: 4,
    POPULAR_SIDEBAR: 5,
};

/** Posts per category/tag/author archive page. */
export const LISTING_PAGE_SIZE = 20;

/** Category slugs for homepage sections that require category-filtered posts. */
export const HOMEPAGE_CATEGORIES = {
    SIDEBAR: 'news',
    NEW_RELEASES: 'new-releases',
    EDITORS_PICKS: 'upcoming-releases',
    LATEST_NEWS: 'news',
    BOTTOM_SECTION: 'music-videos',
    MUST_WATCH: 'music-videos',
} as const;

// --- Metadata ---
export const METADATA = {
    title: 'The Music Bugle',
    description: 'Music interviews, artist profiles, and features.',
    image: `${SITE_URL}/og-preview.jpg`,
};

// --- Ad Sizes ---
export const AD_SIZES = {
    // Standard AdSense Sizes
    MEDIUM_RECTANGLE: {
        width: "w-[300px]",
        height: "h-[250px]"
    },
    LARGE_RECTANGLE: {
        width: "w-[336px]",
        height: "h-[280px]"
    },
    LEADERBOARD: {
        width: "w-[728px]",
        height: "h-[90px]"
    },
    LARGE_LEADERBOARD: {
        width: "w-[970px]",
        height: "h-[90px]"
    },
    MOBILE_BANNER: {
        width: "w-[320px]",
        height: "h-[50px]"
    },

    MOBILE_LEADERBOARD: {
        width: "w-[320px]",
        height: "h-[50px]"
    },
    LARGE_MOBILE_BANNER: {
        width: "w-[320px]",
        height: "h-[100px]"
    },
    BILLBOARD: {
        width: "w-[970px]",
        height: "h-[250px]"
    },
    WIDE_SKYSCRAPER: {
        width: "w-[160px]",
        height: "h-[600px]"
    },
    SKYSCRAPER: {
        width: "w-[120px]",
        height: "h-[600px]"
    },
    HALF_PAGE: {
        width: "w-[300px]",
        height: "h-[600px]"
    },
    SQUARE: {
        width: "w-[250px]",
        height: "h-[250px]"
    },
    SMALL_SQUARE: {
        width: "w-[200px]",
        height: "h-[200px]"
    },
    SMALL_RECTANGLE: {
        width: "w-[180px]",
        height: "h-[150px]"
    },
    BUTTON: {
        width: "w-[125px]",
        height: "h-[125px]"
    },
    BANNER: {
        width: "w-[468px]",
        height: "h-[60px]"
    },
    PORTRAIT: {
        width: "w-[300px]",
        height: "h-[1050px]"
    },

    // Responsive / Composite Sizes (Preserving existing behavior)
    RESPONSIVE_RECTANGLE: {
        width: "w-[300px] md:w-[336px]",
        height: "h-[250px] md:h-[280px]"
    },
    RESPONSIVE_LEADERBOARD: {
        width: "w-[320px] md:w-[728px] lg:w-[970px]",
        height: "min-h-[50px] md:min-h-[90px]"
    },
    // Custom UI sizes. Heights are min-h so the slot is reserved before the ad loads (no layout shift).
    // 300px wide: the article sidebar is sticky, and Google caps sticky ads at 300px.
    SIDEBAR: {
        width: "w-[300px]",
        height: "min-h-[250px]"
    },
    LARGE_VERTICAL: {
        width: "w-[300px]",
        height: "min-h-[600px]"
    },


};