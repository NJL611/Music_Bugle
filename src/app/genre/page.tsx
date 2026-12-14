import type { Metadata } from "next";
import Image from "next/image";
import type { SanityDocument } from "next-sanity";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import Link from "@/components/ui/Link";
import { GENRE_CONTAINER, GenreHeader, type MosaicTile } from "@/components/genre/GenreSections";
import { fetchGenreIndex, type GenreIndexEntry } from "@/lib/fetchers";
import { METADATA, SITE_URL } from "@/lib/constants";
import { artistFromTitle, getPostImageOrFallback, resolvePostPath } from "@/lib/utils";

// /genre: a cover mosaic, then one card per genre (cover, artist chip, intro, latest post); the "Genres" nav item lands here.
// Covers are picked so no image repeats on the page; genres with no posts are left out, since their own pages 404.

const DESCRIPTION = `Browse ${METADATA.title}'s interviews and album reviews by genre, from folk and singer-songwriters to punk, metal and electronic.`;

export const metadata: Metadata = {
  title: "Genres",
  description: DESCRIPTION,
  openGraph: { title: `Genres - ${METADATA.title}`, description: DESCRIPTION, url: `${SITE_URL}/genre`, type: "website" },
  alternates: { canonical: `${SITE_URL}/genre` },
};

export const revalidate = 3600;

const imageRef = (post: SanityDocument): string | undefined => post.mainImage?.asset?._ref;

// Genres share many posts (rock and indie, pop and R&B), so each pick skips what an earlier genre already showed.
function pickPosts(genres: GenreIndexEntry[]) {
  const shownPosts = new Set<string>();
  const shownImages = new Set<string>();
  const freshImage = (post: SanityDocument | null): post is SanityDocument => {
    const ref = post && imageRef(post);
    return !!ref && !shownImages.has(ref);
  };
  const showImage = (post: SanityDocument) => {
    shownPosts.add(post._id);
    shownImages.add(imageRef(post)!);
  };

  const cards = genres.map((genre) => {
    const image = [genre.featured, ...genre.candidates].find(freshImage);
    if (image) showImage(image);
    const latest = genre.candidates.find((post) => !shownPosts.has(post._id));
    if (latest) shownPosts.add(latest._id);
    return { genre, image, latest };
  });

  const mosaic: MosaicTile[] = [];
  for (const genre of genres) {
    if (mosaic.length === 6) break;
    const post = genre.candidates.find((p) => !shownPosts.has(p._id) && freshImage(p));
    if (!post) continue;
    showImage(post);
    mosaic.push({ genre, post });
  }

  return { cards, mosaic };
}

export default async function GenresPage() {
  const genres = (await fetchGenreIndex()).filter((g) => g.postCount > 0);
  const { cards, mosaic } = pickPosts(genres);

  return (
    <main className="bg-white min-h-screen">
      <Nav />
      <GenreHeader
        heading="Genres"
        intro="Every artist we've talked to and every record we've reviewed, sorted by sound. Pick a genre to start."
        mosaic={mosaic}
      />

      <div className={`${GENRE_CONTAINER} py-14`}>
        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ genre, image, latest }) => {
            const href = `/genre/${genre.slug}`;
            const artist = image && artistFromTitle(image.title);
            return (
              <li key={genre._id} className="flex flex-col">
                {/* Hidden from the tab order and screen readers: the title link below goes to the same page. */}
                <Link
                  href={href}
                  aria-hidden="true"
                  tabIndex={-1}
                  className="relative mb-5 block aspect-4/3 overflow-hidden rounded bg-[#E6E6E6]"
                >
                  {image && (
                    <Image
                      src={getPostImageOrFallback(image, 800, 600)}
                      alt={image.title}
                      fill
                      loading="lazy"
                      sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  )}
                  {artist && (
                    <span className="absolute left-3 top-3 rounded-full bg-theme-dark px-2.5 py-[5px] text-[12px] font-medium text-white">
                      {artist}
                    </span>
                  )}
                </Link>
                <h2 className="mb-2 font-prata text-[28px] leading-[1.2] text-theme-dark">
                  <Link href={href} className="font-prata text-[28px] transition-colors hover:text-theme-red">
                    {genre.title}
                  </Link>
                </h2>
                {genre.intro && <p className="mb-5 flex-1 text-[15px] leading-[1.55] text-theme-text">{genre.intro}</p>}
                {latest && (
                  <Link href={resolvePostPath(latest)} className="mt-auto block border-t border-[#E6E6E6] pt-[14px]">
                    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-theme-red">Latest</span>
                    <span className="block text-[15px] font-normal leading-[1.4] text-theme-dark">{latest.title}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <Footer />
    </main>
  );
}
