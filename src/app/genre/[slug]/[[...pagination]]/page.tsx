import { Fragment, cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import { Pagination } from "@/components/layout/Pagination";
import { parseListingSegments } from "@/components/layout/ListingPage";
import { FeedPostRow } from "@/components/posts/PostFeed";
import { AdUnit, SidebarAdWidget } from "@/components/ui/AdUnit";
import {
  ArtistIndex,
  GENRE_CONTAINER,
  GenreBar,
  GenreHeader,
  NeighborGenres,
  StartHere,
} from "@/components/genre/GenreSections";
import { fetchAllGenres, fetchGenreData, fetchGenrePosts, fetchGenreTitles } from "@/lib/fetchers";
import { LISTING_PAGE_SIZE, METADATA, SITE_URL } from "@/lib/constants";
import { MIN_INDEXABLE_LISTING_POSTS, listingPagePath, listingRobots } from "@/lib/utils";

// Genre hub: /genre/<slug> (header, picks, latest, A–Z artists) and /genre/<slug>/page/N (header and list only).
// Later pages drop the picks and A–Z so they don't duplicate page 1. Path segments, not ?page=, keep every page ISR.

type PageProps = { params: Promise<{ slug: string; pagination?: string[] }> };

// Metadata and the page both need the genre; one Sanity request per render.
const getGenre = cache(fetchGenreData);

const headingFor = (title: string, page: number) => (page > 1 ? `${title} – Page ${page}` : title);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, pagination } = await params;
  const page = parseListingSegments(pagination);
  const genre = page ? await getGenre(slug) : null;
  if (!page || !genre) return { title: "Not Found" };

  const title = headingFor(genre.title, page);
  const description = genre.intro || `${genre.title} interviews and album reviews on ${METADATA.title}.`;
  const url = `${SITE_URL}${listingPagePath(`/genre/${slug}`, page)}`;

  return {
    title,
    description,
    openGraph: { title: `${title} - ${METADATA.title}`, description, url, type: "website" },
    alternates: { canonical: url },
    robots: listingRobots(genre.postCount, genre.latestAt),
  };
}

export const revalidate = 3600;

// Without this Next renders every hit dynamically (no-store), and bot crawls burned the Sanity API CDN quota.
export async function generateStaticParams() {
  return [];
}

export default async function GenrePage({ params }: PageProps) {
  const { slug, pagination } = await params;
  const page = parseListingSegments(pagination);
  if (!page) notFound();
  const isFirst = page === 1;

  const [genre, posts, allGenres, titles] = await Promise.all([
    getGenre(slug),
    fetchGenrePosts(slug, page),
    fetchAllGenres(),
    isFirst ? fetchGenreTitles(slug) : Promise.resolve([]),
  ]);

  // Empty genres and out-of-range pages 404 so they aren't indexed as thin pages.
  if (!genre || !posts?.length) notFound();

  // Empty genres would 404, so they stay out of the bar and the neighbor links.
  const liveGenres = allGenres.filter((g) => g.postCount > 0);
  const live = new Set(liveGenres.map((g) => g.slug));
  const neighbors = (genre.neighbors ?? []).filter((n) => live.has(n.slug));
  const picks = genre.picks ?? [];

  // Same AdSense minimum-content rule as FeedLayout: a thin list carries no ads at all.
  const renderAds = posts.length >= MIN_INDEXABLE_LISTING_POSTS;
  const basePath = `/genre/${slug}`;
  const totalPages = Math.ceil(genre.postCount / LISTING_PAGE_SIZE);

  return (
    <main className="bg-white min-h-screen">
      <Nav />
      <GenreBar genres={liveGenres} current={slug} />
      <GenreHeader
        heading={headingFor(genre.title, page)}
        crumb={{ label: genre.title, href: isFirst ? undefined : basePath }}
        intro={isFirst ? genre.intro : undefined}
        featured={isFirst ? genre.featured : null}
      />

      <div className={`${GENRE_CONTAINER} flex flex-col gap-16 py-14`}>
        {isFirst && picks.length >= 3 && <StartHere picks={picks.slice(0, 3)} />}

        {renderAds && <AdUnit variant="responsive-leaderboard" />}

        <div className="flex flex-col gap-8 lg:flex-row">
          <section aria-label={`${genre.title} posts`} className="w-full lg:w-2/3">
            {isFirst && <h2 className="mb-8 font-prata text-[30px] text-theme-dark">Latest</h2>}
            <div className="flex flex-col gap-10">
              {posts.map((post, index) => (
                <Fragment key={post._id}>
                  <FeedPostRow post={post} />
                  {renderAds && index === 2 && posts.length > 3 && <AdUnit className="mb-8" />}
                </Fragment>
              ))}
              {totalPages > 1 && <Pagination page={page} totalPages={totalPages} basePath={basePath} />}
            </div>
          </section>

          <aside className="flex w-full flex-col gap-8 lg:w-[31%]">
            <NeighborGenres genres={neighbors} />
            {renderAds && <SidebarAdWidget className="" />}
          </aside>
        </div>

        {isFirst && <ArtistIndex genreTitle={genre.title} titles={titles} />}
      </div>

      <Footer />
    </main>
  );
}
