// ============================================================
// Scraper Orchestrator
// Runs all scrapers in parallel with Promise.allSettled
// One failing scraper NEVER blocks others
// ============================================================
import { scrapeHackerNews } from './hackernews.js';
import { scrapeReddit } from './reddit.js';
import { scrapeDevTo } from './devto.js';
import { scrapeGitHub } from './github.js';
import { scrapeRSS } from './rss.js';
import { scrapeJobs } from './jobs.js';

/**
 * Run all scrapers in parallel.
 * Returns a summary object with per-source results.
 */
export async function scrapeAll() {
  const startTime = Date.now();
  console.log('\n🚀 ═══════════════════════════════════════════════');
  console.log('🚀 Starting full scrape cycle...');
  console.log('🚀 ═══════════════════════════════════════════════\n');

  const scrapers = [
    { name: 'HackerNews', fn: scrapeHackerNews },
    { name: 'Reddit', fn: scrapeReddit },
    { name: 'Dev.to', fn: scrapeDevTo },
    { name: 'GitHub', fn: scrapeGitHub },
    { name: 'RSS', fn: scrapeRSS },
    { name: 'Jobs', fn: scrapeJobs },
  ];

  // Run all scrapers concurrently — each is isolated
  const results = await Promise.allSettled(
    scrapers.map(async ({ name, fn }) => {
      try {
        const result = await fn();
        return { name, ...result };
      } catch (error) {
        console.error(`❌ [${name}] Scraper crashed:`, error.message);
        return { name, saved: 0, errors: 1, crashed: true };
      }
    })
  );

  // Build summary
  const summary = {
    duration: `${((Date.now() - startTime) / 1000).toFixed(1)}s`,
    sources: [],
    totalSaved: 0,
    totalErrors: 0,
  };

  for (const result of results) {
    const data =
      result.status === 'fulfilled'
        ? result.value
        : { name: 'Unknown', saved: 0, errors: 1, crashed: true };

    summary.sources.push(data);
    summary.totalSaved += data.saved || 0;
    summary.totalErrors += data.errors || 0;
  }

  console.log('\n📊 ═══════════════════════════════════════════════');
  console.log(`📊 Scrape cycle complete in ${summary.duration}`);
  console.log(`📊 Total saved: ${summary.totalSaved} | Total errors: ${summary.totalErrors}`);
  console.log('📊 ═══════════════════════════════════════════════\n');

  return summary;
}

export default scrapeAll;
