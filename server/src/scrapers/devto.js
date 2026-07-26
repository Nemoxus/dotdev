// ============================================================
// 🔵 Dev.to Scraper
// Fetches top 20 articles from the past day
// ============================================================
import axios from 'axios';
import Article from '../models/Article.js';
import { categorize } from './utils.js';

const DEVTO_URL = 'https://dev.to/api/articles';

/**
 * Scrape top articles from Dev.to.
 * @returns {{ saved: number, errors: number }}
 */
export async function scrapeDevTo() {
  console.log('🔵 [Dev.to] Starting scrape...');

  const { data: articles } = await axios.get(DEVTO_URL, {
    params: { top: 1, per_page: 20 },
    headers: { 'User-Agent': 'DotDev/1.0' },
    timeout: 10000,
  });

  let saved = 0;
  let errors = 0;

  for (const article of articles) {
    try {
      const category = categorize(
        article.title || '',
        article.description || ''
      );

      await Article.updateOne(
        { url: article.url },
        {
          $set: {
            title: article.title || 'Untitled',
            url: article.url,
            description: (article.description || '').substring(0, 500),
            thumbnail: article.cover_image || article.social_image || '',
            source: 'devto',
            sourceIcon: '🔵',
            author: article.user?.name || article.user?.username || 'Unknown',
            category,
            score: article.public_reactions_count || 0,
            commentCount: article.comments_count || 0,
            commentUrl: article.url,
            publishedAt: new Date(article.published_at || Date.now()),
            scrapedAt: new Date(),
          },
        },
        { upsert: true }
      );
      saved++;
    } catch (err) {
      if (err.code !== 11000) {
        console.error(`🔵 [Dev.to] Error saving article:`, err.message);
      }
      errors++;
    }
  }

  console.log(`🔵 [Dev.to] Done — saved: ${saved}, errors: ${errors}`);
  return { saved, errors };
}

export default scrapeDevTo;
