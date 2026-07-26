// ============================================================
// 🟢 GitHub Trending Scraper
// Fetches trending repositories created in the last 7 days
// using the GitHub Search API
// ============================================================
import axios from 'axios';
import Article from '../models/Article.js';
import { categorize } from './utils.js';

const GITHUB_SEARCH_URL = 'https://api.github.com/search/repositories';
const MAX_REPOS = 20;

/**
 * Scrape trending GitHub repositories.
 * @returns {{ saved: number, errors: number }}
 */
export async function scrapeGitHub() {
  console.log('🟢 [GitHub] Starting scrape...');

  // Repos created in the last 7 days, sorted by stars
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const { data } = await axios.get(GITHUB_SEARCH_URL, {
    params: {
      q: `created:>${sevenDaysAgo}`,
      sort: 'stars',
      order: 'desc',
      per_page: MAX_REPOS,
    },
    headers: {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'DotDev/1.0',
    },
    timeout: 15000,
  });

  const repos = data?.items || [];

  let saved = 0;
  let errors = 0;

  for (const repo of repos) {
    try {
      const description = repo.description || '';
      const category = categorize(repo.full_name, description);

      await Article.updateOne(
        { url: repo.html_url },
        {
          $set: {
            title: `⭐ ${repo.full_name} — ${repo.stargazers_count} stars`,
            url: repo.html_url,
            description: description.substring(0, 500),
            thumbnail: repo.owner?.avatar_url || '',
            source: 'github',
            sourceIcon: '🟢',
            author: repo.owner?.login || 'Unknown',
            category,
            score: repo.stargazers_count || 0,
            commentCount: repo.forks_count || 0,
            commentUrl: `${repo.html_url}/issues`,
            publishedAt: new Date(repo.created_at || Date.now()),
            scrapedAt: new Date(),
          },
        },
        { upsert: true }
      );
      saved++;
    } catch (err) {
      if (err.code !== 11000) {
        console.error(`🟢 [GitHub] Error saving repo:`, err.message);
      }
      errors++;
    }
  }

  console.log(`🟢 [GitHub] Done — saved: ${saved}, errors: ${errors}`);
  return { saved, errors };
}

export default scrapeGitHub;
