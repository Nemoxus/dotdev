// ============================================================
// 🟣 Reddit Scraper — OAuth2 Authenticated
//
// Subreddits: r/technology, r/programming, r/artificial,
//             r/webdev, r/MachineLearning
//
// ── Setup Instructions ──────────────────────────────────────
// 1. Go to https://www.reddit.com/prefs/apps
// 2. Click "create another app..." at the bottom
// 3. Choose "script" as the app type
// 4. Set redirect URI to http://localhost:8080 (not used but required)
// 5. Note the client_id (shown under the app name) and client_secret
// 6. Add them to your .env as REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET
// ============================================================
import axios from 'axios';
import Article from '../models/Article.js';
import { categorize } from './utils.js';

const SUBREDDITS = ['technology', 'programming', 'artificial', 'webdev', 'MachineLearning'];
const POSTS_PER_SUB = 10;

/**
 * Obtain a Reddit OAuth2 access token using client credentials grant.
 * Returns null if credentials are missing or auth fails.
 */
async function getAccessToken() {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;

  if (!clientId || !clientSecret || clientId === 'your_reddit_client_id') {
    console.warn('🟣 [Reddit] OAuth credentials missing — skipping Reddit scrape');
    return null;
  }

  try {
    const { data } = await axios.post(
      'https://www.reddit.com/api/v1/access_token',
      'grant_type=client_credentials',
      {
        auth: { username: clientId, password: clientSecret },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'DotDev/1.0',
        },
        timeout: 10000,
      }
    );
    return data.access_token;
  } catch (err) {
    console.error('🟣 [Reddit] OAuth token request failed:', err.message);
    return null;
  }
}

/**
 * Fetch hot posts from a single subreddit.
 */
async function fetchSubreddit(subreddit, token) {
  const { data } = await axios.get(
    `https://oauth.reddit.com/r/${subreddit}/hot`,
    {
      params: { limit: POSTS_PER_SUB },
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'DotDev/1.0',
      },
      timeout: 10000,
    }
  );
  return data?.data?.children || [];
}

/**
 * Scrape hot posts from multiple subreddits.
 * Gracefully skips if OAuth fails.
 * @returns {{ saved: number, errors: number }}
 */
export async function scrapeReddit() {
  console.log('🟣 [Reddit] Starting scrape...');

  const token = await getAccessToken();
  if (!token) {
    return { saved: 0, errors: 0, skipped: true };
  }

  let saved = 0;
  let errors = 0;

  for (const subreddit of SUBREDDITS) {
    try {
      const posts = await fetchSubreddit(subreddit, token);

      for (const { data: post } of posts) {
        // Skip self posts, stickied, and NSFW
        if (post.is_self || post.stickied || post.over_18) continue;

        try {
          const category = categorize(post.title, post.selftext || '');

          await Article.updateOne(
            { url: post.url },
            {
              $set: {
                title: post.title,
                url: post.url,
                description: post.selftext
                  ? post.selftext.substring(0, 500)
                  : '',
                thumbnail:
                  post.thumbnail && post.thumbnail.startsWith('http')
                    ? post.thumbnail
                    : '',
                source: 'reddit',
                sourceIcon: '🟣',
                author: post.author || 'Unknown',
                category,
                score: post.score || 0,
                commentCount: post.num_comments || 0,
                commentUrl: `https://reddit.com${post.permalink}`,
                publishedAt: new Date((post.created_utc || 0) * 1000),
                scrapedAt: new Date(),
              },
            },
            { upsert: true }
          );
          saved++;
        } catch (err) {
          if (err.code !== 11000) {
            console.error(`🟣 [Reddit] Error saving post:`, err.message);
          }
          errors++;
        }
      }
    } catch (err) {
      console.error(`🟣 [Reddit] Error fetching r/${subreddit}:`, err.message);
      errors++;
    }
  }

  console.log(`🟣 [Reddit] Done — saved: ${saved}, errors: ${errors}`);
  return { saved, errors };
}

export default scrapeReddit;
