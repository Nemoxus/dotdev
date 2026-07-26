/**
 * Returns a human-readable relative time string
 * @param {string|Date} date
 * @returns {string} e.g., "3h ago", "2d ago", "just now"
 */
export function timeAgo(date) {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSeconds < 30) return 'just now';
  if (diffMinutes < 1) return `${diffSeconds}s ago`;
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 5) return `${diffWeeks}w ago`;
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${diffYears}y ago`;
}

/**
 * Truncate text to a maximum length with ellipsis
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(text, maxLength = 150) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, '') + '…';
}

/**
 * Format a number to abbreviated form
 * @param {number} num
 * @returns {string} e.g., "1.2k", "3.4M"
 */
export function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  if (num < 1000) return num.toString();
  if (num < 1000000) {
    const formatted = (num / 1000).toFixed(1);
    return formatted.endsWith('.0')
      ? formatted.slice(0, -2) + 'k'
      : formatted + 'k';
  }
  const formatted = (num / 1000000).toFixed(1);
  return formatted.endsWith('.0')
    ? formatted.slice(0, -2) + 'M'
    : formatted + 'M';
}

/**
 * Get an emoji for a given category
 * @param {string} category
 * @returns {string}
 */
export function getCategoryEmoji(category) {
  const emojiMap = {
    all: '📰',
    'ai & ml': '🤖',
    'ai': '🤖',
    'machine learning': '🤖',
    'web dev': '💻',
    'web development': '💻',
    'frontend': '💻',
    'backend': '💻',
    startups: '🚀',
    startup: '🚀',
    jobs: '💼',
    career: '💼',
    science: '🔬',
    research: '🔬',
    mobile: '📱',
    ios: '📱',
    android: '📱',
    security: '🔒',
    cybersecurity: '🔒',
    devops: '⚙️',
    cloud: '☁️',
    data: '📊',
    'data science': '📊',
    blockchain: '⛓️',
    crypto: '⛓️',
    gaming: '🎮',
    design: '🎨',
    'open source': '🌐',
    programming: '🧑‍💻',
    tools: '🛠️',
  };

  const key = category?.toLowerCase?.() || '';
  return emojiMap[key] || '📄';
}

/**
 * Get display info for a source
 * @param {string} source
 * @returns {{ name: string, color: string, initial: string }}
 */
export function getSourceIcon(source) {
  const sourceMap = {
    'hacker news': { name: 'Hacker News', color: '#FF6600', initial: 'HN' },
    hackernews: { name: 'Hacker News', color: '#FF6600', initial: 'HN' },
    hn: { name: 'Hacker News', color: '#FF6600', initial: 'HN' },
    reddit: { name: 'Reddit', color: '#FF4500', initial: 'R' },
    'dev.to': { name: 'DEV.to', color: '#0A0A0A', initial: 'D' },
    devto: { name: 'DEV.to', color: '#0A0A0A', initial: 'D' },
    github: { name: 'GitHub', color: '#333333', initial: 'GH' },
    'product hunt': { name: 'Product Hunt', color: '#DA552F', initial: 'PH' },
    producthunt: { name: 'Product Hunt', color: '#DA552F', initial: 'PH' },
    techcrunch: { name: 'TechCrunch', color: '#0A9B00', initial: 'TC' },
    verge: { name: 'The Verge', color: '#E5127D', initial: 'TV' },
    'the verge': { name: 'The Verge', color: '#E5127D', initial: 'TV' },
    lobsters: { name: 'Lobsters', color: '#AC130D', initial: 'L' },
    medium: { name: 'Medium', color: '#000000', initial: 'M' },
    arxiv: { name: 'arXiv', color: '#B31B1B', initial: 'AX' },
  };

  const key = source?.toLowerCase?.() || '';
  return sourceMap[key] || {
    name: source || 'Unknown',
    color: '#6B6B6B',
    initial: (source || 'U').charAt(0).toUpperCase(),
  };
}

/**
 * Debounce a function call
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timeoutId;
  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
  debounced.cancel = () => clearTimeout(timeoutId);
  return debounced;
}

/**
 * Generate a slug from a string
 * @param {string} str
 * @returns {string}
 */
export function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Capitalize first letter
 * @param {string} str
 * @returns {string}
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
