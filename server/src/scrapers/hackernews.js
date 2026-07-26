// ============================================================
// 🔶 Hacker News Scraper
// Fetches top 25 stories from the HN Firebase API
// ============================================================
import axios from 'axios';
import Article from '../models/Article.js';
import { categorize } from './utils.js';

const HN_TOP_URL = 'https://hacker-news.firebaseio.com/v0/topstories.json';
const HN_ITEM_URL = 'https://hacker-news.firebaseio.com/v0/item';
const MAX_STORIES = 25;

/**
 * Fetch a single HN story by ID.
 */
async function fetchStory(id) {
  const { data } = await axios.get(`${HN_ITEM_URL}/${id}.json`, {
    timeout: 10000,
  });
  return data;
}

/**
 * Scrape top stories from Hacker News.
 * @returns {{ saved: number, errors: number }}
 */
export async function scrapeHackerNews() {
  console.log('🔶 [HackerNews] Starting scrape...');

  const { data: topIds } = await axios.get(HN_TOP_URL, { timeout: 10000 });
  const ids = topIds.slice(0, MAX_STORIES);

  let saved = 0;
  let errors = 0;

  // Fetch all stories concurrently (in batches of 10 for politeness)
  const stories = await Promise.allSettled(ids.map((id) => fetchStory(id)));

  for (const result of stories) {
    if (result.status === 'rejected' || !result.value) {
      errors++;
      continue;
    }

    const story = result.value;

    // Skip stories without a URL (e.g., Ask HN, Show HN text posts)
    if (!story.url) continue;

    try {
      const category = categorize(story.title, '');

      await Article.updateOne(
        { url: story.url },
        {
          $set: {
            title: story.title || 'Untitled',
            url: story.url,
            description: '',
            source: 'hackernews',
            sourceIcon: '🔶',
            author: story.by || 'Unknown',
            category,
            score: story.score || 0,
            commentCount: story.descendants || 0,
            commentUrl: `https://news.ycombinator.com/item?id=${story.id}`,
            publishedAt: new Date((story.time || 0) * 1000),
            scrapedAt: new Date(),
          },
        },
        { upsert: true }
      );
      saved++;
    } catch (err) {
      // Duplicate key errors are expected and fine
      if (err.code !== 11000) {
        console.error(`🔶 [HackerNews] Error saving story ${story.id}:`, err.message);
      }
      errors++;
    }
  }

  console.log(`🔶 [HackerNews] Done — saved: ${saved}, errors: ${errors}`);
  return { saved, errors };
}

export default scrapeHackerNews;
