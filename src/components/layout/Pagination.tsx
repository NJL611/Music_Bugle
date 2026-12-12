import Link from "@/components/ui/Link";
import { listingPagePath } from "@/lib/utils";

// Numbered archive pager shared by FeedLayout (category/tag/author) and the genre pages: a 5-page window plus first/last.
// Plain <a> links (server HTML) so crawlers and AdSense reviewers can walk the whole archive.

export interface ListingPagination {
    page: number;
    totalPages: number;
    basePath: string;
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

export function Pagination({ page, totalPages, basePath }: ListingPagination) {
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
