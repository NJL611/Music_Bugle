// Creates the genre docs behind /genre/* and fills post.genres from each post's tags (map below, no AI calls).
// Only posts with no genres yet are touched, so Studio edits and enrich-post's picks survive a re-run.
// node --env-file=.env.local sanity/scripts/seedGenres.js [--yes] [--unmatched]

const { createClient } = require('@sanity/client');

// Tag slugs as they exist in the dataset (expanded from the planning regexes against live tags, 2026-12-12).
// "acoustic" is deliberately absent: it put metal artists in Folk.
const GENRES = [
    {
        slug: 'indie-alt-rock',
        title: 'Indie & Alt Rock',
        neighbors: ['rock', 'punk-emo', 'pop'],
        intro: 'Guitar bands working the left of the dial: indie rock, alt-rock, grunge, shoegaze and the post-rock and math-rock crowd.',
        tags: [
            'indie-rock', 'alt-rock', 'alternative-rock', 'grunge', 'post-rock', '90s-alt-rock', 'garage-rock', 'shoegaze',
            'math-rock', 'art-rock', 'indie', 'alt-indie', 'noise-rock', 'alt-indie-rock', 'slowcore',
            'acoustic-alternative-rock', 'indie-alt-rock', 'indie-alt', 'post-grunge', '90s-grunge', 'dark-grunge', '70s-alt-rock',
        ],
    },
    {
        slug: 'punk-emo',
        title: 'Punk & Emo',
        neighbors: ['indie-alt-rock', 'metal', 'rock'],
        intro: 'Fast, loud and heart-on-sleeve: pop-punk, hardcore, post-hardcore, emo and the post-punk bands keeping it all moving.',
        tags: [
            'pop-punk', 'punk', 'emo', 'post-hardcore', 'post-punk', 'punk-rock', 'hardcore', 'skate-punk', 'melodic-punk',
            'hardcore-punk', 'ska-punk', 'folk-punk', 'disco-punk', 'celtic-punk', 'anarcho-punk',
            'melodic-hardcore', 'indie-punk', 'noise-punk', 'gutter-punk', 'diy-punk', 'art-punk', 'alt-punk', 'queercore',
            'easycore', 'cowpunk',
        ],
    },
    {
        slug: 'rock',
        title: 'Rock',
        neighbors: ['indie-alt-rock', 'metal', 'punk-emo'],
        intro: 'Big riffs and bigger choruses: hard rock, rock and roll, psych, stoner, blues-rock and power-pop.',
        tags: [
            'hard-rock', 'pop-rock', 'rock-n-roll', 'power-pop', 'psychedelic', 'progressive-rock', 'psychedelic-rock',
            'psych-rock', 'surf-rock', 'stoner-rock', 'blues-rock', 'glam-rock',
            'classic-rock', 'heavy-rock', 'rockabilly', 'rap-rock', 'shock-rock', 'dance-rock', 'disco-rock', 'jazz-rock',
            'christian-rock', '70s-arena-rock', 'experimental-rock', 'indie-psych', 'sludge-rock', 'rock-opera', 'cinematic-rock',
        ],
    },
    {
        slug: 'singer-songwriter',
        title: 'Singer-Songwriter',
        neighbors: ['folk', 'pop', 'indie-alt-rock'],
        intro: 'Songs that start with one voice and one instrument: songwriters telling their own stories, in their own words.',
        tags: ['singer-songwriter'],
    },
    {
        slug: 'pop',
        title: 'Pop',
        neighbors: ['singer-songwriter', 'electronic', 'rnb-soul-hiphop'],
        intro: 'Hooks first: indie-pop, alt-pop, synth-pop, dream-pop and the bedroom producers making pop on their own terms.',
        tags: [
            'indie-pop', 'alt-pop', 'synth-pop', 'dreamy-pop', 'new-wave', 'electro-pop', 'bedroom-pop', 'dark-pop',
            'chill-pop', 'trap-pop', 'dream-pop', 'dance-pop',
            'k-pop', 'hyper-pop', 'contemporary-pop', 'jangle-pop', 'noise-pop', 'cinematic-pop', 'dark-synth-pop',
            'trippy-pop', 'mod-pop',
        ],
    },
    {
        slug: 'rnb-soul-hiphop',
        title: 'R&B, Soul & Hip-Hop',
        neighbors: ['pop', 'electronic', 'singer-songwriter'],
        intro: 'Groove and voice: R&B, soul, neo-soul, funk, hip-hop and reggae from artists across the scene.',
        tags: [
            'rb', 'soul', 'hip-hop', 'reggae', 'funk', 'neo-soul', 'progressive-rap', 'pop-rap', 'ska',
            'trapsoul', 'emo-rap', 'melodic-trap', 'slo-fi-hip-hop',
        ],
    },
    {
        slug: 'folk',
        title: 'Folk',
        neighbors: ['singer-songwriter', 'rock', 'indie-alt-rock'],
        intro: 'Songwriters who build from the roots up: front-porch storytellers, country-rock bands and the folk singers working out what Americana sounds like now.',
        tags: [
            'folk', 'americana', 'indie-folk', 'folk-rock', 'country-rock', 'alt-folk', 'folk-punk', 'bluegrass',
            'alt-folk-pop', 'folk-pop', 'neo-folk', 'dark-folk', 'country-pop', 'psychedelic-folk', 'alt-country',
            'outlaw-country', 'pop-country', 'psych-folk', 'dream-folk', 'post-folk', 'afro-appalachian-folk', 'gothic-folk-rock',
        ],
    },
    {
        slug: 'metal',
        title: 'Metal',
        neighbors: ['punk-emo', 'rock', 'indie-alt-rock'],
        intro: 'Heavy in every direction: thrash, doom, death, progressive, metalcore and the bands pushing extreme music forward.',
        tags: [
            'thrash-metal', 'progressive-metal', 'doom-metal', 'heavy-metal', 'metalcore', 'death-metal', 'melodic-death-metal',
            'nu-metal', 'post-metal', 'symphonic-metal', 'alternative-metal', 'extreme-metal', 'black-metal', 'deathcore',
            'atmospheric-black-metal', 'power-metal', 'melodic-black-metal', 'modern-metal', 'rap-metal', 'classic-metal',
            'theatrical-metal', 'progressive-deathdoom-metal', 'fantasy-metal', 'traditional-metal', 'progressive-black-metal',
            'blackened-death-metal', 'symphonic-death-metal', '90s-death-metal', 'doom',
            'melodic-metalcore', 'progressive-metalcore', 'experimental-metalcore', 'metallic-hardcore',
        ],
    },
    {
        slug: 'electronic',
        title: 'Electronic',
        neighbors: ['pop', 'rnb-soul-hiphop', 'indie-alt-rock'],
        intro: 'Synths, samples and machines: electronic, synthwave, darkwave, lo-fi and house from producers and bands alike.',
        tags: [
            'electronic', 'lo-fi', 'dark-wave', 'synthwave', 'house', 'synth-wave', 'electro', 'ambient',
            'techno', 'dark-ambient', 'darkwave', 'dance', 'indie-electronic', 'trip-hop', 'downtempo-trip-hop', 'dungeon-synth',
        ],
    },
];

const MAX_GENRES_PER_POST = 2;
const genreId = (slug) => `genre-${slug}`;

const TAG_GENRES = new Map();
for (const genre of GENRES) {
    for (const tag of genre.tags) TAG_GENRES.set(tag, [...(TAG_GENRES.get(tag) ?? []), genre.slug]);
}

// 3+ matches keep the two genres with the most matching tags; ties go to the genre whose tag comes first
// on the post, since enrich-post lists the post's own subgenres ahead of moods and themes.
function rankGenres(tagSlugs) {
    const scores = new Map();
    tagSlugs.forEach((tag, index) => {
        for (const slug of TAG_GENRES.get(tag) ?? []) {
            const score = scores.get(slug) ?? { slug, count: 0, first: index };
            score.count++;
            scores.set(slug, score);
        }
    });
    return [...scores.values()].sort((a, b) => b.count - a.count || a.first - b.first).map((s) => s.slug);
}

const client = createClient({
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    useCdn: false,
    apiVersion: '2025-02-19',
    perspective: 'raw',
    token: process.env.SANITY_WRITE_TOKEN || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN,
});

async function seedGenres() {
    if (!client.config().projectId) {
        throw new Error('Set NEXT_PUBLIC_SANITY_PROJECT_ID (and SANITY_WRITE_TOKEN to write).');
    }
    const write = process.argv.includes('--yes');
    const listUnmatched = process.argv.includes('--unmatched');

    const existing = await client.fetch('*[_type == "genre"]{"slug": slug.current}');
    const existingSlugs = new Set(existing.map((g) => g.slug));
    console.log(`Genres: ${GENRES.length} defined, ${GENRES.filter((g) => existingSlugs.has(g.slug)).length} already in Sanity.`);

    // Drafts too: a draft without genres would wipe them from the post when it's published.
    const posts = await client.fetch(
        `*[_type == "post" && defined(slug) && !(_id in path("versions.**"))]{
            _id, title, "tags": coalesce(tags[]->slug.current, []), "hasGenres": count(coalesce(genres, [])) > 0
        }`,
    );

    const counts = Object.fromEntries(GENRES.map((g) => [g.slug, 0]));
    const patches = [];
    const unmatched = [];
    let trimmed = 0;
    let skipped = 0;

    for (const post of posts) {
        const isDraft = post._id.startsWith('drafts.');
        if (post.hasGenres) {
            skipped++;
            continue;
        }
        const ranked = rankGenres(post.tags.filter(Boolean));
        if (!ranked.length) {
            if (!isDraft) unmatched.push(post.title);
            continue;
        }
        const picked = ranked.slice(0, MAX_GENRES_PER_POST);
        if (!isDraft) {
            if (ranked.length > MAX_GENRES_PER_POST) trimmed++;
            for (const slug of picked) counts[slug]++;
        }
        patches.push({ id: post._id, genres: picked });
    }

    const published = posts.filter((p) => !p._id.startsWith('drafts.')).length;
    console.log(`\nPosts: ${published} published (+${posts.length - published} drafts). Already have genres: ${skipped}.`);
    console.log('\nNew genre assignments (published posts):');
    for (const genre of GENRES) console.log(`  ${genre.title.padEnd(22)} ${counts[genre.slug]}`);
    console.log(`\nMatched 3+ genres, trimmed to ${MAX_GENRES_PER_POST}: ${trimmed}`);
    console.log(`No genre matched: ${unmatched.length}${listUnmatched ? '' : ' (pass --unmatched to list them)'}`);
    if (listUnmatched) for (const title of unmatched.sort()) console.log(`  - ${title}`);

    if (!write) {
        console.log(`\nDry run (pass --yes to write). Would create ${GENRES.length - existingSlugs.size} genres and patch ${patches.length} posts.`);
        return;
    }

    // createIfNotExists + setIfMissing keep any intro, neighbors or order already edited in Studio.
    const genreTx = client.transaction();
    for (const [order, genre] of GENRES.entries()) {
        const _id = genreId(genre.slug);
        genreTx.createIfNotExists({ _id, _type: 'genre', title: genre.title, slug: { _type: 'slug', current: genre.slug } });
        genreTx.patch(_id, (p) =>
            p.setIfMissing({
                intro: genre.intro,
                order,
                neighbors: genre.neighbors.map((slug) => ({ _key: slug, _type: 'reference', _ref: genreId(slug) })),
            }),
        );
    }
    await genreTx.commit();
    console.log(`\nGenres written.`);

    for (let i = 0; i < patches.length; i += 100) {
        const tx = client.transaction();
        for (const { id, genres } of patches.slice(i, i + 100)) {
            tx.patch(id, (p) =>
                p.setIfMissing({ genres: genres.map((slug) => ({ _key: slug, _type: 'reference', _ref: genreId(slug) })) }),
            );
        }
        await tx.commit();
        console.log(`  Patched ${Math.min(i + 100, patches.length)} / ${patches.length} posts`);
    }
    console.log('\nDone.');
}

seedGenres().catch((err) => {
    console.error('Failed to seed genres:', err.message);
    process.exitCode = 1;
});
