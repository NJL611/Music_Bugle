// One-off Gemini pass for posts the tag map in seedGenres.js left without a genre. Run seedGenres.js --yes first.
// The dry run saves Gemini's picks to a file and --yes writes exactly those, so what you reviewed is what lands.
// node --env-file=.env.local sanity/scripts/classifyGenres.js [--yes]

const fs = require('fs');
const os = require('os');
const path = require('path');
const { createClient } = require('@sanity/client');

const PROPOSALS_FILE = path.join(os.tmpdir(), 'music-bugle-genre-proposals.json');
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
const BODY_CHARS = 4000;

const client = createClient({
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    useCdn: false,
    apiVersion: '2025-02-19',
    perspective: 'raw',
    token: process.env.SANITY_WRITE_TOKEN || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN,
});

const plainText = (blocks) =>
    (Array.isArray(blocks) ? blocks : [])
        .map((b) => (Array.isArray(b?.children) ? b.children.map((c) => c?.text ?? '').join('') : ''))
        .filter(Boolean)
        .join('\n\n');

async function askGemini(post, genres) {
    const prompt = [
        `GENRE_OPTIONS:\n${JSON.stringify(genres.map(({ slug, title, intro }) => ({ slug, title, description: intro })))}`,
        `TITLE:\n${post.title}`,
        `TAGS:\n${JSON.stringify(post.tags)}`,
        `BODY (truncated):\n${plainText(post.body).slice(0, BODY_CHARS)}`,
    ].join('\n\n');

    for (let attempt = 1; attempt <= 6; attempt++) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{
                        text: 'You file music-blog posts under genres. Pick the one or two GENRE_OPTIONS that best fit the music of the artist the post covers, most fitting first. Return an empty list when the post is not about an artist\'s music (a label, festival, venue or industry news) or no option fits. Return JSON only.',
                    }],
                },
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: {
                    response_mime_type: 'application/json',
                    response_schema: {
                        type: 'object',
                        required: ['genres'],
                        properties: {
                            genres: { type: 'array', maxItems: 2, items: { type: 'string', enum: genres.map((g) => g.slug) } },
                        },
                    },
                },
            }),
        });
        if ([429, 500, 502, 503, 504].includes(res.status)) {
            await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
            continue;
        }
        if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
        const json = await res.json();
        const parsed = JSON.parse(json.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}');
        const valid = new Set(genres.map((g) => g.slug));
        return [...new Set(parsed.genres ?? [])].filter((s) => valid.has(s)).slice(0, 2);
    }
    throw new Error('Gemini kept returning 429/5xx.');
}

async function propose() {
    if (!process.env.GEMINI_API_KEY) throw new Error('Set GEMINI_API_KEY.');
    const genres = await client.fetch('*[_type == "genre" && !(_id in path("drafts.**"))] | order(order asc){_id, "slug": slug.current, title, intro}');
    if (!genres.length) throw new Error('No genre docs yet. Run seedGenres.js --yes first.');

    const posts = await client.fetch(
        `*[_type == "post" && defined(slug) && !(_id in path("drafts.**")) && !defined(genres)]{
            _id, title, body, "tags": coalesce(tags[]->title, [])
        }`,
    );
    console.log(`Asking ${MODEL} about ${posts.length} posts with no genre…\n`);

    const proposals = [];
    for (const post of posts) {
        const slugs = await askGemini(post, genres);
        proposals.push({ id: post._id, title: post.title, genres: slugs });
        console.log(`  ${(slugs.join(', ') || '(none)').padEnd(32)} ${post.title}`);
    }
    fs.writeFileSync(PROPOSALS_FILE, JSON.stringify({ genreIds: Object.fromEntries(genres.map((g) => [g.slug, g._id])), proposals }, null, 2));

    const assigned = proposals.filter((p) => p.genres.length).length;
    console.log(`\nDry run: ${assigned} of ${proposals.length} posts would get a genre. Saved to ${PROPOSALS_FILE}; pass --yes to write them.`);
}

async function apply() {
    if (!fs.existsSync(PROPOSALS_FILE)) throw new Error(`No saved proposals at ${PROPOSALS_FILE}. Run without --yes first.`);
    const { genreIds, proposals } = JSON.parse(fs.readFileSync(PROPOSALS_FILE, 'utf8'));

    // "None fit" is written as [] too: enrich-post re-runs on any publish where genres is undefined.
    // Same picks on any open draft, or publishing it would drop them again.
    const drafts = new Set(await client.fetch('*[_id in $ids]._id', { ids: proposals.map((p) => `drafts.${p.id}`) }));
    const tx = client.transaction();
    for (const { id, genres } of proposals) {
        const refs = genres.map((slug) => ({ _key: slug, _type: 'reference', _ref: genreIds[slug] }));
        for (const target of [id, `drafts.${id}`].filter((t) => t === id || drafts.has(t))) {
            tx.patch(target, (p) => p.setIfMissing({ genres: refs }));
        }
    }
    await tx.commit();
    const assigned = proposals.filter((p) => p.genres.length).length;
    console.log(`Wrote genres to ${assigned} posts; marked ${proposals.length - assigned} as no genre.`);
}

(process.argv.includes('--yes') ? apply() : propose()).catch((err) => {
    console.error('Failed:', err.message);
    process.exitCode = 1;
});
