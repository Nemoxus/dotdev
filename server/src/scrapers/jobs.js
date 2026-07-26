// ============================================================
// 💼 Jobs Scraper — Remotive API
// Fetches remote software development jobs
// ============================================================
import axios from 'axios';
import Article from '../models/Article.js';

const REMOTIVE_URL = 'https://remotive.com/api/remote-jobs';
const MAX_JOBS = 20;

/**
 * Scrape remote job listings from Remotive.
 * All jobs get the 'jobs' category by default.
 * @returns {{ saved: number, errors: number }}
 */
export async function scrapeJobs() {
  console.log('💼 [Jobs] Starting scrape...');

  const { data } = await axios.get(REMOTIVE_URL, {
    params: { category: 'software-dev' },
    headers: { 'User-Agent': 'DotDev/1.0' },
    timeout: 15000,
  });

  const jobs = (data?.jobs || []).slice(0, MAX_JOBS);

  let saved = 0;
  let errors = 0;

  for (const job of jobs) {
    const jobUrl = job.url || `https://remotive.com/remote-jobs/${job.id}`;

    try {
      // Clean HTML from description
      const description = (job.description || '')
        .replace(/<[^>]*>/g, '')
        .substring(0, 500)
        .trim();

      await Article.updateOne(
        { url: jobUrl },
        {
          $set: {
            title: `💼 ${job.title} — ${job.company_name || 'Unknown Company'}`,
            url: jobUrl,
            description,
            thumbnail: job.company_logo || '',
            source: 'remotive',
            sourceIcon: '💼',
            author: job.company_name || 'Unknown',
            category: 'jobs',
            score: 0,
            commentCount: 0,
            commentUrl: '',
            publishedAt: new Date(job.publication_date || Date.now()),
            scrapedAt: new Date(),
          },
        },
        { upsert: true }
      );
      saved++;
    } catch (err) {
      if (err.code !== 11000) {
        console.error('💼 [Jobs] Error saving job:', err.message);
      }
      errors++;
    }
  }

  console.log(`💼 [Jobs] Done — saved: ${saved}, errors: ${errors}`);
  return { saved, errors };
}

export default scrapeJobs;
