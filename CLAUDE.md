# DotDev — Project Plan

> An automated, free, minimal newsletter platform that scrapes the latest tech, AI, and job news from across the internet and presents them in a clean, Notion-inspired interface.

---

## 1. Vision

DotDev is a **zero-cost, self-sustaining** newsletter aggregator. It runs on free tiers of Vercel, Render, Firebase, and MongoDB Atlas. A backend cron job scrapes news sources every 30 minutes, deduplicates and categorizes them, and the frontend displays a beautiful, filterable feed. Users authenticate via Google (Firebase Auth), can bookmark articles, and click through to original sources.

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Vercel)                     │
│              Next.js 14 (App Router)                    │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐  │
│  │  Feed   │ │ Category │ │ Bookmarks│ │   Auth     │  │
│  │  Page   │ │  Filter  │ │   Page   │ │  (Firebase)│  │
│  └─────────┘ └──────────┘ └──────────┘ └────────────┘  │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API calls
                       ▼
┌─────────────────────────────────────────────────────────┐
│                   BACKEND (Render)                       │
│               Express.js + Node.js                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐ │
│  │ Scraper  │ │   API    │ │  Cron    │ │ Self-Ping  │ │
│  │ Engine   │ │ Routes   │ │ Scheduler│ │  (10 min)  │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘ │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│              DATABASE (MongoDB Atlas M0)                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                │
│  │ articles │ │  users   │ │bookmarks │                │
│  └──────────┘ └──────────┘ └──────────┘                │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Tech Stack

| Layer      | Technology                | Reason                                        |
|------------|---------------------------|-----------------------------------------------|
| Frontend   | Next.js 14 (App Router)   | SSR/SSG, Vercel-native, great DX              |
| Styling    | Vanilla CSS + CSS Vars    | Full control, Notion-like design system        |
| Auth       | Firebase Auth (Google)    | Free, easy Google sign-in, client-side SDK     |
| Backend    | Express.js + Node.js     | Lightweight, fast, Render-compatible           |
| Database   | MongoDB Atlas (M0 free)  | Flexible schema for articles, 512MB free       |
| ODM        | Mongoose                 | Schema validation, query building              |
| Scraping   | rss-parser, axios, cheerio| RSS feeds + HTML scraping + JSON APIs          |
| Scheduling | node-cron                | In-process cron for scraping cycles            |
| Deployment | Vercel (FE) + Render (BE)| Both have generous free tiers                  |

---

## 4. Data Sources & Scraping Strategy

### 4.1 Tier 1 — Official APIs (Reliable, No Scraping)
| Source         | Method                              | Endpoint / Approach                                           |
|----------------|-------------------------------------|---------------------------------------------------------------|
| Hacker News    | Firebase API                        | `https://hacker-news.firebaseio.com/v0/topstories.json`      |
| Reddit         | JSON API (no auth)                  | `https://www.reddit.com/r/{sub}/hot.json?limit=25`           |
| Dev.to         | REST API                            | `https://dev.to/api/articles?top=1&per_page=20`              |
| GitHub Trending| Unofficial scrape                   | `https://github.com/trending` (cheerio parse)                 |

### 4.2 Tier 2 — RSS Feeds
| Source         | Feed URL                                                     |
|----------------|--------------------------------------------------------------|
| TechCrunch     | `https://techcrunch.com/feed/`                               |
| The Verge      | `https://www.theverge.com/rss/index.xml`                     |
| Ars Technica   | `https://feeds.arstechnica.com/arstechnica/index`            |
| Wired          | `https://www.wired.com/feed/rss`                             |
| MIT Tech Review| `https://www.technologyreview.com/feed/`                     |
| Product Hunt   | `https://www.producthunt.com/feed`                           |
| Lobsters       | `https://lobste.rs/rss`                                      |
| TL;DR Tech     | `https://tldr.tech/api/rss/tech`                             |
| Morning Brew   | RSS if available                                              |

### 4.3 Tier 3 — Job Aggregation
| Source         | Method                                                       |
|----------------|--------------------------------------------------------------|
| Remotive       | `https://remotive.com/api/remote-jobs?category=software-dev` |
| HN Who's Hiring| Scrape monthly HN thread                                    |
| GitHub Jobs    | Community alternatives / awesome-remote-job                  |

> **Note**: Twitter/X and LinkedIn don't have viable free APIs. We'll rely on RSS bridges or community-curated feeds where available.

---

## 5. Database Schema

### `articles` Collection
```json
{
  "_id": "ObjectId",
  "title": "string",
  "url": "string (unique index)",
  "source": "string (e.g., 'hackernews', 'reddit', 'techcrunch')",
  "category": "string (e.g., 'ai', 'webdev', 'jobs', 'startup', 'general')",
  "summary": "string (first 200 chars or meta description)",
  "imageUrl": "string | null",
  "author": "string | null",
  "score": "number (upvotes, points, etc.)",
  "publishedAt": "Date",
  "scrapedAt": "Date",
  "tags": ["string"],
  "metadata": {
    "subreddit": "string | null",
    "comments": "number | null",
    "hnId": "string | null"
  }
}
```

### `users` Collection
```json
{
  "_id": "ObjectId",
  "firebaseUid": "string (unique)",
  "email": "string",
  "displayName": "string",
  "photoUrl": "string",
  "preferences": {
    "categories": ["string"],
    "sources": ["string"]
  },
  "createdAt": "Date",
  "lastLoginAt": "Date"
}
```

### `bookmarks` Collection
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref: users)",
  "articleId": "ObjectId (ref: articles)",
  "createdAt": "Date"
}
```

---

## 6. API Routes (Backend)

| Method | Route                        | Description                        | Auth   |
|--------|------------------------------|------------------------------------|--------|
| GET    | `/api/articles`              | List articles (paginated, filtered)| Public |
| GET    | `/api/articles/:id`          | Single article details             | Public |
| GET    | `/api/categories`            | List available categories          | Public |
| GET    | `/api/sources`               | List available sources             | Public |
| POST   | `/api/bookmarks`             | Bookmark an article                | Auth   |
| GET    | `/api/bookmarks`             | List user bookmarks                | Auth   |
| DELETE | `/api/bookmarks/:id`         | Remove a bookmark                  | Auth   |
| POST   | `/api/users/sync`            | Sync Firebase user to DB           | Auth   |
| GET    | `/api/health`                | Health check (self-ping target)    | Public |
| POST   | `/api/scrape/trigger`        | Manual scrape trigger (admin)      | Admin  |

---

## 7. Frontend Pages

| Route             | Page               | Description                           |
|--------------------|---------------------|---------------------------------------|
| `/`                | Home / Feed         | Main news feed with filters           |
| `/category/[slug]` | Category View       | Filtered by category                  |
| `/bookmarks`       | Bookmarks           | User's saved articles (auth required) |
| `/about`           | About               | About DotDev                          |

---

## 8. Cron & Self-Ping Strategy

```javascript
// Scraping runs every 30 minutes
cron.schedule('*/30 * * * *', () => scrapeAllSources());

// Self-ping every 10 minutes to prevent Render free tier sleep
cron.schedule('*/10 * * * *', () => {
  axios.get(`${process.env.RENDER_EXTERNAL_URL}/api/health`);
});
```

---

## 9. Development Phases

### Phase 1 — Foundation (Current)
- [x] Project planning (CLAUDE.md, Design.md)
- [ ] Initialize Next.js frontend
- [ ] Initialize Express.js backend
- [ ] Set up MongoDB Atlas connection
- [ ] Set up Firebase Auth project

### Phase 2 — Backend Core
- [ ] Build scraper engine (modular, one scraper per source)
- [ ] Implement article deduplication (URL-based unique index)
- [ ] Set up node-cron scheduling
- [ ] Build REST API routes
- [ ] Implement self-ping mechanism
- [ ] Add Firebase Auth middleware for protected routes

### Phase 3 — Frontend Core
- [ ] Design system (CSS variables, components)
- [ ] Home feed page with infinite scroll
- [ ] Category filter sidebar/tabs
- [ ] Source filter chips
- [ ] Article card component
- [ ] Search functionality

### Phase 4 — Auth & User Features
- [ ] Google sign-in with Firebase
- [ ] User profile sync
- [ ] Bookmarks (save/unsave articles)
- [ ] Bookmarks page

### Phase 5 — Polish & Deploy
- [ ] Responsive design (mobile-first)
- [ ] Loading skeletons
- [ ] Error boundaries
- [ ] SEO optimization
- [ ] Deploy frontend to Vercel
- [ ] Deploy backend to Render
- [ ] Environment variables configuration
- [ ] End-to-end testing

### Phase 6 — Enhancements (Post-MVP)
- [ ] Email digest (optional)
- [ ] Dark/Light theme toggle
- [ ] Reading time estimates
- [ ] Trending/Popular section
- [ ] PWA support

---

## 10. Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=https://dotdev-api.onrender.com
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### Backend (.env)
```
PORT=3001
MONGODB_URI=mongodb+srv://...
FIREBASE_SERVICE_ACCOUNT_KEY={}
RENDER_EXTERNAL_URL=https://dotdev-api.onrender.com
NODE_ENV=production
CORS_ORIGIN=https://dotdev.vercel.app
```

---

## 11. Folder Structure

```
DotDev/
├── client/                    # Next.js frontend (deployed to Vercel)
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js            # Home feed
│   │   ├── category/[slug]/
│   │   ├── bookmarks/
│   │   └── about/
│   ├── components/
│   │   ├── ArticleCard.js
│   │   ├── Navbar.js
│   │   ├── Sidebar.js
│   │   ├── FilterChips.js
│   │   ├── SearchBar.js
│   │   ├── AuthButton.js
│   │   └── Skeleton.js
│   ├── lib/
│   │   ├── firebase.js
│   │   ├── api.js
│   │   └── utils.js
│   ├── styles/
│   │   └── globals.css
│   ├── public/
│   ├── next.config.js
│   └── package.json
│
├── server/                    # Express.js backend (deployed to Render)
│   ├── src/
│   │   ├── index.js           # Entry point
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── firebase.js
│   │   ├── models/
│   │   │   ├── Article.js
│   │   │   ├── User.js
│   │   │   └── Bookmark.js
│   │   ├── routes/
│   │   │   ├── articles.js
│   │   │   ├── bookmarks.js
│   │   │   ├── users.js
│   │   │   └── health.js
│   │   ├── scrapers/
│   │   │   ├── index.js       # Scraper orchestrator
│   │   │   ├── hackernews.js
│   │   │   ├── reddit.js
│   │   │   ├── devto.js
│   │   │   ├── github.js
│   │   │   ├── rss.js         # Generic RSS scraper
│   │   │   └── jobs.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   └── cron/
│   │       └── scheduler.js
│   ├── package.json
│   └── .env
│
├── CLAUDE.md                  # This file — project plan
├── Design.md                  # Design system & theme
├── followUp.md                # Development log
└── README.md
```

---

## 12. Suggestions — Future Enhancements

> Features that would make DotDev significantly more interactive, engaging, and appealing.

### 12.1 🔥 Engagement & Discovery

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Daily Digest Recap** | A "Today's Top 10" section at the top of the feed — algorithmically picked from the highest-scoring articles across all sources. Rotates every 24h. | Medium |
| **Trending Pulse** | A real-time "what's trending right now" horizontal ticker/banner showing the top 3 hottest articles based on velocity (score increase over time). Think stock market ticker but for tech news. | Medium |
| **Read Later Queue** | Beyond bookmarks — a dedicated read queue with drag-to-reorder, swipe-to-dismiss, and a "read next" button that auto-advances. | Medium |
| **Article Highlights** | Let users highlight specific lines/quotes from article summaries and save them to a personal "highlights" collection. Like Kindle highlights for news. | Hard |
| **Weekly Wrapped** | A "Spotify Wrapped"-style weekly summary: "You read 47 articles this week, mostly about AI. Your most active day was Tuesday." Beautiful shareable card. | Hard |

### 12.2 🎯 Personalization & Intelligence

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Smart Feed (AI-ranked)** | Use a lightweight scoring algorithm that learns from user behavior (clicks, bookmarks, time on page) and re-ranks the feed to show more relevant content first. | Hard |
| **"For You" Tab** | A separate personalized feed based on category preferences, reading history, and bookmarked article patterns. | Medium |
| **Interest Tags** | Let users follow specific fine-grained tags beyond categories (e.g., `#rust`, `#nextjs`, `#gpt-5`, `#remote-jobs`). Articles auto-tagged via keywords. | Medium |
| **Mute Filters** | Let users mute specific sources, keywords, or topics they don't care about (e.g., "hide all crypto articles"). Stored in user preferences. | Easy |
| **Reading Time Estimate** | Show estimated reading time on each article card (calculated from word count of the summary + source article length). | Easy |

### 12.3 💬 Social & Community

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Reactions** | Quick emoji reactions on articles (🔥 🤯 💡 👀) — lightweight engagement without full comments. Show aggregate reaction counts. | Medium |
| **Share Cards** | Generate beautiful OG-image-style share cards for any article with DotDev branding. One-click copy link or share to Twitter/LinkedIn. | Medium |
| **Public Collections** | Let users create named collections (e.g., "Best AI Papers July 2025") that can be shared via a public URL. Think Spotify playlists but for articles. | Hard |
| **Discussion Threads** | Minimal threaded comments on articles (opt-in). Keep it clean — no upvotes/downvotes, just conversation. | Hard |

### 12.4 🏆 Gamification & Streaks

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Reading Streaks** | Track consecutive days the user visited DotDev. Show a flame icon with streak count in the navbar. "🔥 12-day streak!" | Easy |
| **Achievement Badges** | Unlock badges for milestones: "First Bookmark", "Read 100 Articles", "Night Owl (browsed past midnight)", "Category Explorer (visited all 8 categories)". Display on profile. | Medium |
| **Weekly Leaderboard** | Anonymous aggregate stats: "This week 1,247 readers bookmarked 3,891 articles. Most popular category: AI & ML." Community-wide, no individual ranking. | Medium |
| **XP & Levels** | Earn XP for reading (1 XP), bookmarking (2 XP), reacting (1 XP), sharing (3 XP). Level up with titles: Newbie → Reader → Power User → Tech Oracle. | Medium |

### 12.5 🎨 UI & Experience Polish

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Command Palette** | `Ctrl+K` / `Cmd+K` to open a Notion/Linear-style command palette. Quick-jump to categories, search articles, toggle theme, navigate to bookmarks. | Medium |
| **Keyboard Shortcuts** | `J/K` to navigate articles, `B` to bookmark, `O` to open in new tab, `T` to toggle theme, `S` to focus search. Show shortcut hints in a `?` modal. | Easy |
| **Masonry / Card View Toggle** | Let users switch between the current list view and a Pinterest-style masonry grid view for a more visual browsing experience. | Medium |
| **Infinite Scroll + Virtual List** | Replace "Load More" with true infinite scroll using a virtualized list (react-window) for buttery performance even with 500+ articles. | Medium |
| **Reading Progress** | When a user clicks on an article (opens external link), mark it with a subtle "read" indicator (dimmed card or small checkmark) so they know what they've already seen. | Easy |
| **Glassmorphism Navbar** | Upgrade the navbar with a frosted glass effect (`backdrop-filter: blur + semi-transparent bg`) that subtly shows content scrolling behind it. | Easy |
| **Animated Page Transitions** | Smooth cross-fade or slide transitions between pages using Next.js View Transitions API or Framer Motion. | Medium |
| **Confetti on Milestones** | Tiny confetti burst when a user hits a streak milestone, unlocks a badge, or bookmarks their 50th article. Delightful surprise moments. | Easy |

### 12.6 📊 Advanced Features

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Email Digest** | Optional daily/weekly email with top articles. Use a free email service (Resend free tier: 100 emails/day). Users opt-in from settings. | Hard |
| **PWA (Progressive Web App)** | Add a manifest.json and service worker so users can "install" DotDev on their phone's home screen. Offline support for cached articles. | Medium |
| **RSS Output Feed** | Generate DotDev's own RSS feed (`/feed.xml`) so users can subscribe to DotDev in their existing RSS reader. Meta — an aggregator with its own feed. | Easy |
| **API Access** | Public API with docs (simple Swagger page) so developers can build their own tools on top of DotDev's aggregated data. | Medium |
| **Analytics Dashboard** | Admin-only page showing scraper health, article counts per source, error rates, and user growth charts (using Chart.js or Recharts). | Medium |
| **Multi-language Support** | i18n framework for translating the UI. Start with English, add Hindi, Spanish, etc. Community-contributed translations. | Hard |

### 12.7 🧪 Experimental / Wow Factor

| Feature | Description | Complexity |
|---------|-------------|------------|
| **AI Summary** | Use a free LLM API (Groq free tier / local model) to generate 2-sentence summaries of articles that don't have good descriptions. | Hard |
| **Voice Briefing** | "Read me today's top 5" — use Web Speech API (browser-native, free) to read article titles and summaries aloud. Morning commute mode. | Medium |
| **Live Activity Feed** | A small real-time sidebar widget showing "12 new articles scraped 5 min ago" or "3 people bookmarked this article" using Server-Sent Events. | Hard |
| **Heatmap Calendar** | GitHub-style contribution heatmap showing the user's reading activity across the year. Green squares for days they visited DotDev. | Medium |
| **Focus Mode** | A zen reading mode that hides the sidebar, dims everything except the current article, and plays optional lo-fi background ambiance (using a free audio API). | Medium |

---

### Priority Recommendation (Quick Wins → High Impact)

```
Easy + High Impact (Do First):
├── Reading Time Estimate
├── Reading Streaks (🔥 counter)
├── Keyboard Shortcuts (J/K/B/O)
├── Glassmorphism Navbar
├── Reading Progress (mark as read)
└── Mute Filters

Medium + High Impact (Do Next):
├── Command Palette (Ctrl+K)
├── Daily Digest Recap (Top 10)
├── Trending Pulse ticker
├── Reactions (🔥 🤯 💡)
├── Share Cards
└── Card/List View Toggle

Hard + Wow Factor (Aspirational):
├── Weekly Wrapped
├── AI Summary
├── Smart Feed (AI-ranked)
├── Public Collections
└── Voice Briefing
```

---

*Last updated: July 26, 2025*
