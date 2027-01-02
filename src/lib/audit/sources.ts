import type { AuditIssueDetails } from "@/seo/types";
import type { CrawledPage } from "./types";

/** Where the URLs of an audit are linked from, so a broken URL can be traced to the page to fix. */

/** Source pages stored with an issue. */
export const MAX_SOURCES = 5;

/** Issues about the URL itself: the fix (or the link to change) is usually on the pages that link to it. */
const SOURCE_CODES = new Set(["http_4xx", "http_5xx", "fetch_error", "redirect_loop", "redirect_chain", "http_page", "sitemap_bad_url", "url_params", "url_uppercase", "url_underscores", "url_too_long"]);

/**
 * For each page, the indexes of the distinct crawled HTML pages linking to it (self-links
 * excluded). A link to a redirecting URL also counts for the redirect's target, so the target
 * isn't reported as an orphan.
 */
export function linkSources(pages: CrawledPage[], byUrl: Map<string, number>): number[][] {
  const sources: number[][] = pages.map(() => []);
  pages.forEach((page, i) => {
    if (!page.isHtml) return;
    const targets = new Set<number>();
    for (const link of page.internalLinks) {
      const j = byUrl.get(link);
      if (j === undefined || link === page.url) continue;
      targets.add(j);
      const target = pages[j];
      if (target.redirects.length && !target.redirectLoop) {
        const k = byUrl.get(target.finalUrl);
        if (k !== undefined && target.finalUrl !== page.url) targets.add(k);
      }
    }
    for (const j of targets) sources[j].push(i);
  });
  return sources;
}

/**
 * The source facts of an issue: `foundOn` (first pages linking to the URL), `foundOnCount` (all of
 * them) and `inSitemap`. `discoveredOn` is the page where the crawler first saw the URL, used when
 * no stored link names it (canonical and hreflang targets, redirect targets, trimmed link lists).
 */
export function sourceDetails(code: string, page: CrawledPage, sources: string[], discoveredOn?: string | null): AuditIssueDetails {
  if (!SOURCE_CODES.has(code)) return {};
  const urls = sources.length ? sources : discoveredOn && discoveredOn !== page.url ? [discoveredOn] : [];
  return {
    ...(urls.length ? { foundOn: urls.slice(0, MAX_SOURCES), foundOnCount: urls.length } : {}),
    ...(page.inSitemap ? { inSitemap: true } : {}),
  };
}
