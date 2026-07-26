<div align="center">
  <h1>DotDev</h1>
  <p><strong>Your automated, minimal tech newsletter aggregator.</strong></p>
</div>

DotDev is a self-sustaining tech news platform that brings the best stories from across the internet into a clean, Notion-inspired interface. Instead of checking five different websites, DotDev aggregates, deduplicates, and categorizes articles from Hacker News, Reddit, Dev.to, TechCrunch, and more.

## ✨ Features
- **Automated Scraping:** Background cron jobs fetch the latest articles every 30 minutes.
- **Smart Categorization:** Articles are intelligently categorized (AI, Web Dev, Startups, Jobs, etc.) using regex keyword mapping.
- **Auto-Cleanup:** Built-in TTL indexes automatically remove articles older than 7 days to conserve database space.
- **Minimalist UI:** A stunning, premium frontend inspired by Notion, featuring masonry grids, dark mode, and Lucide icons.
- **Reactions & Bookmarks:** Users can bookmark articles and add optimistic reactions (🔥, 🤯, 💡, 👀, 😄).
- **Social Sharing:** Beautiful share cards for easily posting links to X (Twitter) or LinkedIn.

## 🛠️ Tech Stack
- **Frontend:** Next.js 14, React, Vanilla CSS modules, Firebase Auth.
- **Backend:** Node.js, Express.js, Cheerio (for scraping), node-cron.
- **Database:** MongoDB Atlas (Mongoose).

## 🚀 Deployment

This project is designed to be fully cloud-hosted on free-tier services.

### Backend (Render)
1. Deploy the `server` folder to Render as a Web Service.
2. Set the following environment variables:
   - `MONGODB_URI`
   - `FIREBASE_SERVICE_ACCOUNT_KEY`
   - `SELF_PING_URL` (Set to your Render URL, e.g., `https://your-api.onrender.com/api/health`)
   - `CORS_ORIGIN` (Set to your frontend URL)
3. **Note on Render Free Tier:** The backend includes a self-pinging cron job that hits the `/api/health` endpoint every 10 minutes. If you configure the `SELF_PING_URL` environment variable, the server will keep itself awake 24/7!

### Frontend (Vercel)
1. Deploy the `client` folder to Vercel.
2. Set the following environment variables:
   - `NEXT_PUBLIC_API_URL` (Your Render backend URL)
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
