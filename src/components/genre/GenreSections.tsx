import Image from "next/image";
import type { SanityDocument } from "next-sanity";
import Link from "@/components/ui/Link";
import type { GenreSummary } from "@/lib/fetchers";
import { HERO_IMAGE_SIZES } from "@/lib/constants";
import { artistFromTitle, getPostImageOrFallback, resolvePostPath } from "@/lib/utils";

// Genre hub sections for /genre and /genre/<slug>: black genre bar and header, "Start here", neighbors, A–Z artists.
// Server components, so every link is in the static HTML; text sizes sit on text elements because styles.css gives every element 15px.

export const GENRE_CONTAINER = "w-full mx-auto px-8 2xl:px-64";

// On the black bands the accent is #E58A8B, not theme-red, which fails contrast there.
export function GenreBar({ genres, current }: { genres: GenreSummary[]; current?: string }) {
    return (
        <nav aria-label="Genres" className="bg-theme-dark border-b border-[#3A3737]">
            <ul className={`${GENRE_CONTAINER} flex gap-7 overflow-x-auto whitespace-nowrap`}>
                {genres.map((genre) => {
                    const active = genre.slug === current;
                    return (
                        <li key={genre._id} className="flex-none">
                            <Link
                                href={`/genre/${genre.slug}`}
                                aria-current={active ? "page" : undefined}
                                className={`inline-flex min-h-11 items-center border-y-2 text-sm transition-colors ${
                                    active
                                        ? "border-t-transparent border-b-[#E58A8B] font-graphiknormal text-white"
                                        : "border-transparent text-[#B5B0B0] hover:text-white"
                                }`}
                            >
                                {genre.title}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

interface GenreHeaderProps {
    heading: string;
    /** Last breadcrumb after Home / Genres; omitted on /genre itself. */
    crumb?: { label: string; href?: string };
    intro?: string;
    featured?: SanityDocument | null;
}

export function GenreHeader({ heading, crumb, intro, featured }: GenreHeaderProps) {
    const crumbLink = "text-[13px] text-[#B5B0B0] hover:text-white transition-colors";
    const slim = !intro && !featured;

    return (
        <section className="bg-theme-dark text-white">
            <div className={`${GENRE_CONTAINER} flex flex-wrap items-center gap-14 ${slim ? "py-10" : "py-14 md:pb-16"}`}>
                <div className="min-w-0 flex-[1_1_480px]">
                    <nav aria-label="Breadcrumb" className="mb-7">
                        <ol className="flex flex-wrap gap-1.5 text-[13px] text-[#B5B0B0]">
                            <li className="text-[13px]"><Link href="/" className={crumbLink}>Home</Link> /</li>
                            {crumb ? (
                                <>
                                    <li className="text-[13px]"><Link href="/genre" className={crumbLink}>Genres</Link> /</li>
                                    <li className="text-[13px]" aria-current={crumb.href ? undefined : "page"}>
                                        {crumb.href ? <Link href={crumb.href} className={crumbLink}>{crumb.label}</Link> : crumb.label}
                                    </li>
                                </>
                            ) : (
                                <li className="text-[13px]" aria-current="page">Genres</li>
                            )}
                        </ol>
                    </nav>
                    <h1 className={`font-abril leading-[1.05] ${slim ? "text-4xl md:text-5xl" : "mb-5 text-5xl md:text-6xl"}`}>{heading}</h1>
                    {intro && <p className="max-w-[520px] text-lg leading-relaxed text-[#E4E0E0]">{intro}</p>}
                </div>
                {featured && <FeaturedCard post={featured} />}
            </div>
        </section>
    );
}

function FeaturedCard({ post }: { post: SanityDocument }) {
    const category = post.categories?.[0]?.title;
    return (
        <Link href={resolvePostPath(post)} className="group flex min-w-0 flex-[1_1_460px] flex-col gap-3">
            <span className="relative block aspect-16/10 overflow-hidden rounded">
                <Image
                    src={getPostImageOrFallback(post, 1600, 1000)}
                    alt={post.title}
                    fill
                    priority
                    fetchPriority="high"
                    sizes={HERO_IMAGE_SIZES}
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </span>
            <span className="font-graphiknormal text-[11px] uppercase tracking-[0.14em] text-[#E58A8B]">
                Featured{category ? ` · ${category}` : ""}
            </span>
            <span className="font-prata text-2xl leading-tight text-white transition-colors md:text-[26px] group-hover:text-[#E58A8B]">
                {post.title}
            </span>
            {post.subtitle && <span className="text-[15px] text-[#CFCACA]">{post.subtitle}</span>}
        </Link>
    );
}

export function StartHere({ picks }: { picks: SanityDocument[] }) {
    return (
        <section aria-labelledby="start-here">
            <h2 id="start-here" className="mb-1.5 font-prata text-[30px] text-theme-dark">Start here</h2>
            <p className="mb-6 text-[15px] text-gray-600">Three stories we&apos;d hand a new reader, picked by our editors.</p>
            <ul className="grid gap-7 md:grid-cols-3">
                {picks.map((post) => (
                    <li key={post._id} className="border-t-2 border-theme-dark pt-4">
                        <Link href={resolvePostPath(post)} className="group flex flex-col gap-1.5">
                            {post.categories?.[0]?.title && (
                                <span className="font-graphiknormal text-[11px] uppercase tracking-[0.12em] text-theme-red">
                                    {post.categories[0].title}
                                </span>
                            )}
                            <span className="font-prata text-[19px] leading-snug text-theme-dark transition-colors group-hover:text-theme-red">
                                {post.title}
                            </span>
                            {post.subtitle && <span className="text-sm leading-normal text-theme-text">{post.subtitle}</span>}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function NeighborGenres({ genres }: { genres: { title: string; slug: string }[] }) {
    if (!genres.length) return null;
    return (
        <section className="rounded-md bg-theme-bg-light p-6">
            <h2 className="mb-3.5 font-prata text-xl text-theme-dark">Neighboring genres</h2>
            <ul>
                {genres.map((genre) => (
                    <li key={genre.slug} className="border-t border-gray-300">
                        <Link
                            href={`/genre/${genre.slug}`}
                            className="flex min-h-12 items-center justify-between text-[15px] text-theme-text transition-colors hover:text-theme-red"
                        >
                            {genre.title}
                            <span aria-hidden="true" className="text-theme-red">→</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

// "The Ruddy Ruckus" files under R; accents fold so "Ólafur" isn't stranded after Z.
const sortKey = (name: string) => name.replace(/^the\s+/i, "").normalize("NFD").replace(/[̀-ͯ]/g, "");

function groupArtists(titles: { title: string; slug: string }[]) {
    // Titles arrive newest first, so an artist covered twice links to the latest post.
    const artists = new Map<string, { name: string; slug: string }>();
    for (const { title, slug } of titles) {
        const name = artistFromTitle(title);
        if (name && !artists.has(name.toLowerCase())) artists.set(name.toLowerCase(), { name, slug });
    }

    const groups = new Map<string, { name: string; slug: string }[]>();
    const sorted = [...artists.values()].sort((a, b) =>
        sortKey(a.name).localeCompare(sortKey(b.name), "en", { sensitivity: "base" }),
    );
    for (const artist of sorted) {
        const first = sortKey(artist.name).charAt(0).toUpperCase();
        const letter = /[A-Z]/.test(first) ? first : "#";
        groups.set(letter, [...(groups.get(letter) ?? []), artist]);
    }
    return [...groups.entries()].sort(([a], [b]) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)));
}

export function ArtistIndex({ genreTitle, titles }: { genreTitle: string; titles: { title: string; slug: string }[] }) {
    const letters = groupArtists(titles);
    if (!letters.length) return null;

    return (
        <section aria-labelledby="artists-covered" className="border-t-2 border-theme-dark pt-10">
            <h2 id="artists-covered" className="mb-1.5 font-prata text-[30px] text-theme-dark">Artists we&apos;ve covered</h2>
            <p className="mb-7 text-[15px] text-gray-600">
                Everyone we&apos;ve covered in {genreTitle}, A to Z. Each name opens their interview or review.
            </p>
            <div className="columns-2 gap-10 sm:columns-3 lg:columns-4">
                {letters.map(([letter, artists]) => (
                    <div key={letter} className="mb-5 break-inside-avoid">
                        <h3 className="mb-1 font-abril text-xl text-theme-red">{letter}</h3>
                        <ul>
                            {artists.map((artist) => (
                                <li key={artist.slug}>
                                    <Link
                                        href={resolvePostPath(artist.slug)}
                                        className="block py-[3px] text-[15px] text-theme-text transition-colors hover:text-theme-red"
                                    >
                                        {artist.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    );
}
