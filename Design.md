# DotDev — Design System

> Clean, minimal, Notion-inspired design language.

---

## 1. Design Philosophy

DotDev follows the **"invisible interface"** principle — the design should get out of the way and let content breathe. Inspired by Notion, Linear, and Arc Browser.

**Core principles:**
- **Whitespace is a feature** — generous padding and margins
- **Typography-first** — the type does the heavy lifting
- **Subtle depth** — light shadows, no harsh borders
- **Micro-interactions** — smooth transitions that feel alive
- **Monochrome + one accent** — restrained color palette

---

## 2. Color Palette

### Light Mode (Default)
```css
:root {
  /* Backgrounds */
  --bg-primary: #FFFFFF;
  --bg-secondary: #F7F7F5;        /* Notion's warm gray */
  --bg-tertiary: #EDECE9;
  --bg-hover: #F1F1EF;
  --bg-active: #E8E7E4;

  /* Text */
  --text-primary: #191919;         /* Near-black, softer than pure black */
  --text-secondary: #6B6B6B;
  --text-tertiary: #9B9B9B;
  --text-link: #2383E2;            /* Notion blue */

  /* Borders */
  --border-default: #E8E7E4;
  --border-hover: #D3D1CB;

  /* Accent */
  --accent-primary: #2383E2;       /* Notion blue */
  --accent-primary-hover: #1B6EC2;
  --accent-primary-light: #E8F0FE;
  --accent-success: #0F7B6C;       /* Teal green */
  --accent-warning: #D9730D;       /* Orange */
  --accent-danger: #E03E3E;        /* Red */

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.08);
  --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.10);

  /* Overlays */
  --overlay-light: rgba(255, 255, 255, 0.8);
  --overlay-dark: rgba(0, 0, 0, 0.04);
}
```

### Dark Mode
```css
[data-theme="dark"] {
  --bg-primary: #191919;
  --bg-secondary: #202020;
  --bg-tertiary: #2F2F2F;
  --bg-hover: #2C2C2C;
  --bg-active: #333333;

  --text-primary: #E8E7E4;
  --text-secondary: #9B9B9B;
  --text-tertiary: #6B6B6B;
  --text-link: #529CCA;

  --border-default: #333333;
  --border-hover: #444444;

  --accent-primary: #529CCA;
  --accent-primary-hover: #6BAEDC;
  --accent-primary-light: #1E2D3D;

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.4);
  --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.5);
}
```

---

## 3. Typography

**Font Stack**: Inter (Google Fonts) — clean, highly legible, used by Notion, Linear, Vercel.

```css
:root {
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;

  /* Font Sizes — modular scale (1.2 ratio) */
  --text-xs: 0.694rem;     /* 11px */
  --text-sm: 0.833rem;     /* 13px */
  --text-base: 1rem;       /* 16px */
  --text-md: 1.125rem;     /* 18px */
  --text-lg: 1.25rem;      /* 20px */
  --text-xl: 1.5rem;       /* 24px */
  --text-2xl: 1.875rem;    /* 30px */
  --text-3xl: 2.25rem;     /* 36px */
  --text-4xl: 3rem;        /* 48px */

  /* Font Weights */
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;

  /* Line Heights */
  --leading-tight: 1.2;
  --leading-snug: 1.375;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;

  /* Letter Spacing */
  --tracking-tight: -0.02em;
  --tracking-normal: 0;
  --tracking-wide: 0.02em;
}
```

### Type Hierarchy
| Element         | Size        | Weight    | Color           | Tracking    |
|-----------------|-------------|-----------|-----------------|-------------|
| Page Title      | `--text-3xl`| Bold      | `--text-primary`| Tight       |
| Section Header  | `--text-xl` | Semibold  | `--text-primary`| Tight       |
| Card Title      | `--text-md` | Semibold  | `--text-primary`| Normal      |
| Body            | `--text-base`| Normal   | `--text-primary`| Normal      |
| Caption/Meta    | `--text-sm` | Normal    | `--text-secondary`| Normal    |
| Tag/Badge       | `--text-xs` | Medium    | `--text-secondary`| Wide       |

---

## 4. Spacing System

8px base grid:

```css
:root {
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
}
```

---

## 5. Border Radius

```css
:root {
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 9999px;
}
```

---

## 6. Component Design Specs

### 6.1 Article Card

```
┌──────────────────────────────────────────────────┐
│                                                  │
│  ┌──────┐  Article Title Goes Here               │
│  │SOURCE│  Caption text • 3h ago • 142 pts       │
│  │ icon │                                        │
│  └──────┘  A brief summary or description of     │
│            the article content goes here...       │
│                                                  │
│  ┌─────┐ ┌────┐ ┌──────┐           ┌──────────┐ │
│  │ AI  │ │Web │ │Startup│           │ Bookmark │ │
│  └─────┘ └────┘ └──────┘           └──────────┘ │
│                                                  │
└──────────────────────────────────────────────────┘
```

- Background: `--bg-primary`
- Border: `1px solid --border-default`
- Radius: `--radius-lg`
- Padding: `--space-5`
- Hover: border becomes `--border-hover`, `--shadow-sm` appears
- Transition: `all 150ms ease`
- Title: `--text-md`, `--font-semibold`, truncate at 2 lines
- Source icon: 20x20px, rounded, grayscale → color on hover
- Meta text: `--text-sm`, `--text-secondary`
- Tags: pill-shaped, `--bg-secondary`, `--text-sm`

### 6.2 Navbar

```
┌────────────────────────────────────────────────────────┐
│  ⬡ DotDev              🔍 Search...     [Avatar] ▾    │
└────────────────────────────────────────────────────────┘
```

- Height: 56px
- Background: `--bg-primary` with `backdrop-filter: blur(12px)`
- Border-bottom: `1px solid --border-default`
- Position: `sticky`, top: 0, z-index: 100
- Logo: Custom icon + "DotDev" in `--font-semibold`
- Search: Ghost input, icon-prefix, expands on focus

### 6.3 Sidebar / Category Nav

```
┌────────────────┐
│                │
│  📰 All        │  ← active state: --bg-hover, --text-primary
│  🤖 AI & ML    │
│  💻 Web Dev    │
│  🚀 Startups   │
│  💼 Jobs       │
│  🔬 Science    │
│  📱 Mobile     │
│  🔒 Security   │
│                │
│  ─────────     │
│  ⭐ Bookmarks  │
│  ⚙️ Settings   │
│                │
└────────────────┘
```

- Width: 240px (collapsible on mobile)
- Items: `--space-2` padding, `--radius-md` on hover
- Active: `--bg-hover` background, `--font-medium`
- Icons: emoji or simple SVGs, 18px
- Transition: background 120ms ease

### 6.4 Filter Chips

```
[ All ] [ 🔥 Hot ] [ ⏰ Latest ] [ Reddit ] [ HN ] [ Dev.to ]
```

- Pill shape: `--radius-full`
- Inactive: `--bg-secondary`, `--text-secondary`
- Active: `--accent-primary`, white text
- Gap: `--space-2`
- Transition: background 150ms ease, transform: scale(0.98) on press

### 6.5 Source Badges

Each news source gets a consistent icon and color:

| Source       | Color   | Icon            |
|--------------|---------|-----------------|
| Hacker News  | #FF6600 | Y combinator    |
| Reddit       | #FF4500 | Reddit alien    |
| Dev.to       | #0A0A0A | DEV logo        |
| TechCrunch   | #0A9E01 | TC              |
| The Verge    | #EC008C | V               |
| GitHub       | #333333 | Octocat         |
| Product Hunt | #DA552F | PH              |
| Wired        | #000000 | WIRED           |

---

## 7. Animations & Transitions

```css
:root {
  --transition-fast: 120ms ease;
  --transition-base: 200ms ease;
  --transition-slow: 300ms ease;
  --transition-spring: 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Key Animations

1. **Card Entrance**: fade-in + slide-up (staggered by 50ms per card)
   ```css
   @keyframes fadeInUp {
     from { opacity: 0; transform: translateY(8px); }
     to { opacity: 1; transform: translateY(0); }
   }
   ```

2. **Skeleton Loading**: Notion-style shimmer
   ```css
   @keyframes shimmer {
     0% { background-position: -200% 0; }
     100% { background-position: 200% 0; }
   }
   ```

3. **Bookmark Toggle**: scale bounce
   ```css
   @keyframes bookmarkPop {
     0% { transform: scale(1); }
     50% { transform: scale(1.3); }
     100% { transform: scale(1); }
   }
   ```

4. **Page Transitions**: cross-fade between routes (using Next.js)

5. **Hover States**: all interactive elements have smooth color/shadow transitions

---

## 8. Responsive Breakpoints

```css
/* Mobile first approach */
--breakpoint-sm: 640px;     /* Small tablets */
--breakpoint-md: 768px;     /* Tablets */
--breakpoint-lg: 1024px;    /* Small laptops */
--breakpoint-xl: 1280px;    /* Desktops */
--breakpoint-2xl: 1536px;   /* Large screens */
```

### Layout Behavior

| Breakpoint    | Sidebar  | Cards/Row | Navbar Search |
|---------------|----------|-----------|---------------|
| < 640px       | Hidden (hamburger) | 1 | Icon only |
| 640–1024px    | Collapsed (icons)  | 1 | Compact   |
| 1024–1280px   | Full     | 1-2       | Full          |
| > 1280px      | Full     | 2-3       | Full          |

---

## 9. Iconography

Use **Lucide Icons** (open source, consistent, used by Notion) via `lucide-react`.

Style:
- Stroke width: 1.5px
- Size: 18px (inline), 20px (nav), 24px (hero)
- Color: `currentColor` (inherits text color)

---

## 10. Logo Concept

```
  ⬡ DotDev
```

- Icon: Hexagon with a dot inside (representing a node in a network)
- Font: "DotDev" in Inter Bold, with "Dot" in `--text-secondary` and "Dev" in `--text-primary`
- Alternative: Monogram "d." in a rounded square

---

## 11. Empty & Loading States

### Skeleton (Loading)
Notion-style skeleton with warm gray blocks and shimmer animation.

```
┌──────────────────────────────────────────────────┐
│  ┌──────┐  ████████████████████████              │
│  │ ▓▓▓▓ │  ████████████ • ████ • ████            │
│  └──────┘  █████████████████████████████████     │
│            ██████████████████████████████         │
│  ┌─────┐ ┌────┐ ┌──────┐                        │
│  │ ▓▓▓ │ │ ▓▓ │ │ ▓▓▓▓ │                        │
│  └─────┘ └────┘ └──────┘                        │
└──────────────────────────────────────────────────┘
```

### Empty State
Centered illustration + message:
- "No articles yet" or "Nothing bookmarked"
- Subtle line illustration (or emoji)
- Call to action button

---

*This design system ensures DotDev feels premium, fast, and delightfully minimal — like a tool you'd pay for, but it's free.*
