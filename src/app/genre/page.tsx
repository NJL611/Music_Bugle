import type { Metadata } from "next";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import Link from "@/components/ui/Link";
import { GENRE_CONTAINER, GenreBar, GenreHeader } from "@/components/genre/GenreSections";
import { fetchAllGenres } from "@/lib/fetchers";
import { METADATA, SITE_URL } from "@/lib/constants";

// /genre: every genre hub with its intro and post count; the "Genres" nav item lands here.
// Genres with no posts are left out, since their own pages 404.

const DESCRIPTION = `Browse ${METADATA.title}'s interviews and album reviews by genre, from folk and singer-songwriters to punk, metal and electronic.`;

export const metadata: Metadata = {
  title: "Genres",
  description: DESCRIPTION,
  openGraph: { title: `Genres - ${METADATA.title}`, description: DESCRIPTION, url: `${SITE_URL}/genre`, type: "website" },
  alternates: { canonical: `${SITE_URL}/genre` },
};

export const revalidate = 3600;

export default async function GenresPage() {
  const genres = (await fetchAllGenres()).filter((g) => g.postCount > 0);

  return (
    <main className="bg-white min-h-screen">
      <Nav />
      <GenreBar genres={genres} />
      <GenreHeader
        heading="Genres"
        intro="Every artist we've talked to and every record we've reviewed, sorted by sound. Pick a genre to start."
      />

      <div className={`${GENRE_CONTAINER} py-14`}>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {genres.map((genre) => (
            <li key={genre._id} className="border-t-2 border-theme-dark pt-4">
              <Link href={`/genre/${genre.slug}`} className="group flex flex-col gap-2">
                <span className="font-prata text-2xl text-theme-dark transition-colors group-hover:text-theme-red">{genre.title}</span>
                {genre.intro && <span className="text-[15px] leading-normal text-theme-text">{genre.intro}</span>}
                <span className="font-graphiknormal text-[11px] uppercase tracking-[0.12em] text-theme-red">
                  {genre.postCount} {genre.postCount === 1 ? "story" : "stories"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Footer />
    </main>
  );
}
