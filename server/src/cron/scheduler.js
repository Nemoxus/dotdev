// ============================================================
// Cron Scheduler
// - Scrape all sources every 30 minutes
// - Self-ping every 10 minutes to keep Render alive
// - Initial scrape after 10 second delay on startup
// ============================================================
import cron from 'node-cron';
import axios from 'axios';
import { scrapeAll } from '../scrapers/index.js';

/**
 * Start all cron jobs.
 */
export function startScheduler() {
  // ── Scrape every 30 minutes ────────────────────────────────
  cron.schedule('*/30 * * * *', async () => {
    console.log('⏰ [Cron] Scheduled scrape triggered');
    try {
      await scrapeAll();
    } catch (error) {
      console.error('❌ [Cron] Scrape cycle failed:', error.message);
    }
  });
  console.log('⏰ [Cron] Scraper scheduled — runs every 30 minutes');

  // ── Self-ping every 10 minutes (keep Render free tier alive) ──
  const pingUrl = process.env.SELF_PING_URL || `http://localhost:${process.env.PORT || 3001}/api/health`;

  cron.schedule('*/10 * * * *', async () => {
    try {
      await axios.get(pingUrl, { timeout: 5000 });
      console.log('🏓 [Cron] Self-ping successful');
    } catch (error) {
      console.warn('🏓 [Cron] Self-ping failed:', error.message);
    }
  });
  console.log(`🏓 [Cron] Self-ping scheduled — every 10 minutes → ${pingUrl}`);

  // ── Initial scrape after 10 second delay ───────────────────
  console.log('⏳ [Cron] Initial scrape will start in 10 seconds...');
  setTimeout(async () => {
    console.log('⏰ [Cron] Running initial scrape...');
    try {
      await scrapeAll();
    } catch (error) {
      console.error('❌ [Cron] Initial scrape failed:', error.message);
    }
  }, 10_000);
}

export default startScheduler;
