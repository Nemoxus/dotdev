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

*Last updated: July 21, 2025*
