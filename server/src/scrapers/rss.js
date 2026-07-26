// ============================================================
// 🟠 RSS Feed Scraper — Generic parser for multiple feeds
//
// Sources: TechCrunch, The Verge, Ars Technica, Wired, Lobsters
// ============================================================
import RssParser from 'rss-parser';
import Article from '../models/Article.js';
import { categorize } from './utils.js';

const parser = new RssParser({
  timeout: 15000,
  headers: { 'User-Agent': 'DotDev/1.0' },
});

/**
 * Feed definitions: each has a URL, source name, and icon.
 */
const FEEDS = [
  {
    url: 'https://techcrunch.com/feed/',
    source: 'techcrunch',
    icon: '🟠',
    label: 'TechCrunch',
  },
  {
    url: 'https://www.theverge.com/rss/index.xml',
    source: 'theverge',
    icon: '🔴',
    label: 'The Verge',
  },
  {
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    source: 'arstechnica',
    icon: '🟤',
    label: 'Ars Technica',
  },
  {
    url: 'https://www.wired.com/feed/rss',
    source: 'wired',
    icon: '⚪',
    label: 'Wired',
  },
  {
    url: 'https://lobste.rs/rss',
    source: 'lobsters',
    icon: '🔻',
    label: 'Lobsters',
  },
];

/**
 * Parse and save articles from a single RSS feed.
 */
async function scrapeFeed({ url, source, icon, label }) {
  console.log(`${icon} [${label}] Fetching feed...`);

  const feed = await parser.parseURL(url);
  const items = (feed.items || []).slice(0, 20); // cap at 20 per feed

  let saved = 0;
  let errors = 0;

  for (const item of items) {
    const articleUrl = item.link || item.guid;
    if (!articleUrl) continue;

    try {
      // Extract a clean description (strip HTML tags)
      const rawDesc =
        item.contentSnippet || item.content || item.summary || '';
      const description = rawDesc
        .replace(/<[^>]*>/g, '')
        .substring(0, 500)
        .trim();

      const category = categorize(item.title || '', description);

      await Article.updateOne(
        { url: articleUrl },
        {
          $set: {
            title: (item.title || 'Untitled').trim(),
            url: articleUrl,
            description,
            thumbnail: item.enclosure?.url || '',
            source,
            sourceIcon: icon,
            author: item.creator || item.author || item['dc:creator'] || 'Unknown',
            category,
            score: 0,
            commentCount: 0,
            commentUrl: '',
            publishedAt: new Date(item.pubDate || item.isoDate || Date.now()),
            scrapedAt: new Date(),
          },
        },
        { upsert: true }
      );
      saved++;
    } catch (err) {
      if (err.code !== 11000) {
        console.error(`${icon} [${label}] Error saving article:`, err.message);
      }
      errors++;
    }
  }

  console.log(`${icon} [${label}] Done — saved: ${saved}, errors: ${errors}`);
  return { source: label, saved, errors };
}

/**
 * Scrape all configured RSS feeds.
 * Each feed is isolated — one failure doesn't block others.
 * @returns {{ results: Array, totalSaved: number, totalErrors: number }}
 */
export async function scrapeRSS() {
  console.log('🟠 [RSS] Starting all RSS feed scrapes...');

  const results = [];
  let totalSaved = 0;
  let totalErrors = 0;

  for (const feed of FEEDS) {
    try {
      const result = await scrapeFeed(feed);
      results.push(result);
      totalSaved += result.saved;
      totalErrors += result.errors;
    } catch (err) {
      console.error(`${feed.icon} [${feed.label}] Feed scrape failed:`, err.message);
      results.push({ source: feed.label, saved: 0, errors: 1 });
      totalErrors++;
    }
  }

  console.log(
    `🟠 [RSS] All feeds done — totalSaved: ${totalSaved}, totalErrors: ${totalErrors}`
  );
  return { saved: totalSaved, errors: totalErrors };
}

export default scrapeRSS;
