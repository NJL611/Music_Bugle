"use client";

import type { SanityDocument } from "next-sanity";
import { FeedPostRow } from "@/components/posts/PostFeed";
import { PopularPostsWidget } from "@/components/layout/Sidebar";
import { SidebarAdWidget } from "@/components/ui/AdUnit";

import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import { CategoryFeatureGrid } from "@/components/sections/PostSections";
import Link from "@/components/ui/Link";
import { MIN_INDEXABLE_LISTING_POSTS, listingPagePath } from "@/lib/utils";

// Shared shell for category, tag, author, trending and popular listings: header, feature grid, feed, sidebar, footer.
// Footer stays a static import so its legal links are in the server HTML, not left to hydration.

interface ListingPagination {
    page: number;
    totalPages: number;
    basePath: string;
}

interface FeedLayoutProps {
    title: string;
    description?: string;
    mainPosts: SanityDocument[];
    popularPosts: SanityDocument[];
    categoryLabel?: string; // Added to customize the small label above title
    showAds?: boolean;
    pagination?: ListingPagination;
}

// Up to five pages around the current one, pinned to the start or end; head/tail add the first and last pages.
// null is an ellipsis; a gap of one page shows that page instead.
function pageItems(page: number, totalPages: number) {
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    const end = Math.min(totalPages, start + 4);
    const window = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    const bridge = (a: number, b: number): (number | null)[] => (b - a === 2 ? [a + 1] : b - a > 2 ? [null] : []);
    const head = start > 1 ? [1, ...bridge(1, start)] : [];
    const tail = end < totalPages ? [...bridge(end, totalPages), totalPages] : [];
    return { head, window, tail };
}

// Plain <a> links (server HTML) so crawlers and AdSense reviewers can walk the whole archive.
function Pagination({ page, totalPages, basePath }: ListingPagination) {
    const box = "h-8 min-w-8 items-center justify-center px-2 font-graphiknormal";
    const linkText = "text-gray-700 hover:text-theme-red transition-colors";
    const linkClass = `flex ${box} ${linkText}`;
    const { head, window, tail } = pageItems(page, totalPages);

    // First/last pages and ellipses are hidden on phones so the row fits one line: ← five pages →.
    const item = (n: number | null, key: string, edge: boolean) => {
        const display = edge ? "hidden sm:flex" : "flex";
        if (n === null) return <span key={key} className={`${display} px-1 text-gray-400`}>…</span>;
        if (n === page) return <span key={key} aria-current="page" className={`${display} ${box} bg-theme-red text-white`}>{n}</span>;
        return <Link key={key} href={listingPagePath(basePath, n)} aria-label={`Page ${n}`} className={`${display} ${box} ${linkText}`}>{n}</Link>;
    };

    return (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1 border-t border-gray-200 pt-6 text-sm">
            {page > 1 && (
                <Link href={listingPagePath(basePath, page - 1)} className={linkClass} aria-label="Newer posts">
                    ←<span className="hidden sm:inline ml-1">Newer</span>
                </Link>
            )}
            {head.map((n, i) => item(n, `head-${i}`, true))}
            {window.map((n) => item(n, `page-${n}`, false))}
            {tail.map((n, i) => item(n, `tail-${i}`, true))}
            {page < totalPages && (
                <Link href={listingPagePath(basePath, page + 1)} className={linkClass} aria-label="Older posts">
                    <span className="hidden sm:inline mr-1">Older</span>→
                </Link>
            )}
        </nav>
    );
}

export default function FeedLayout({
    title,
    description,
    mainPosts,
    popularPosts,
    categoryLabel = "Category",
    showAds = true,
    pagination,
}: FeedLayoutProps) {

    // AdSense "minimum content requirements": no ads on screens with little or no
    // publisher content — thin listings are noindexed AND ad-free (noindex alone isn't enough).
    const renderAds = showAds && mainPosts.length >= MIN_INDEXABLE_LISTING_POSTS;
    const showGrid = mainPosts.length > 4;
    const featuredGridPosts = showGrid ? mainPosts.slice(0, 4) : [];
    const feedPosts = showGrid ? mainPosts.slice(4) : mainPosts;

    return (
        <main className="bg-white min-h-screen">
            <Nav />

            <div className="min-h-[90vh] w-full mx-auto px-8 py-6 2xl:px-64">

                <div className="mb-12 border-b border-gray-200 pb-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>

                            <h1 className="text-4xl md:text-5xl font-abril text-gray-900">
                                {title}
                            </h1>
                            {description && (
                                <p className="text-gray-600 mt-3 max-w-2xl font-graphiknormal text-[15px]">
                                    {description}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <CategoryFeatureGrid posts={featuredGridPosts} />

                <div className="flex flex-col lg:flex-row gap-8">

                    <div className="w-full lg:w-2/3">

                        {/* Feed List */}
                        <div className="flex flex-col gap-10">
                            {feedPosts.map((post) => (
                                <FeedPostRow key={post._id} post={post} />
                            ))}

                            {feedPosts.length === 0 && featuredGridPosts.length === 0 && (
                                <div className="py-12 text-center text-gray-500">
                                    No articles found in this section.
                                </div>
                            )}

                            {pagination && pagination.totalPages > 1 && <Pagination {...pagination} />}
                        </div>

                    </div>

                    {/* Sidebar Column (Right, ~1/3) */}
                    <div className="w-full lg:w-[31%] flex flex-col gap-8">

                        {/* Advertisement */}
                        {renderAds && <SidebarAdWidget />}

                        {/* Popular Posts */}
                        <PopularPostsWidget posts={popularPosts} />


                    </div>

                </div>
            </div>

            {/* No posts passed: the curated popular list used to stand in here and labelled 2020 posts "The latest". */}
            <Footer />
        </main>
    );
}

