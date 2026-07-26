// ============================================================
// Category Utility — Intelligent keyword-based categorization
// Shared across all scrapers
// ============================================================

const CATEGORY_KEYWORDS = {
  ai: [
    'ai', 'artificial intelligence', 'machine learning', 'deep learning',
    'neural network', 'gpt', 'llm', 'chatgpt', 'openai', 'transformer',
    'nlp', 'natural language', 'computer vision', 'generative',
    'diffusion', 'stable diffusion', 'midjourney', 'anthropic', 'claude',
    'gemini', 'copilot', 'tensorflow', 'pytorch', 'hugging face',
    'langchain', 'rag', 'fine-tuning', 'reinforcement learning',
    'ml', 'bert', 'embedding', 'vector database', 'autonomous',
  ],
  webdev: [
    'react', 'vue', 'angular', 'svelte', 'next.js', 'nextjs', 'nuxt',
    'javascript', 'typescript', 'css', 'html', 'tailwind', 'node.js',
    'nodejs', 'deno', 'bun', 'frontend', 'front-end', 'backend',
    'back-end', 'fullstack', 'full-stack', 'web dev', 'webdev',
    'webpack', 'vite', 'remix', 'astro', 'solidjs', 'htmx',
    'express', 'django', 'flask', 'rails', 'laravel', 'api',
    'rest', 'graphql', 'websocket', 'browser', 'dom', 'pwa',
  ],
  startup: [
    'startup', 'funding', 'venture capital', 'vc', 'seed round',
    'series a', 'series b', 'ipo', 'valuation', 'unicorn',
    'acquisition', 'merger', 'y combinator', 'yc', 'techstars',
    'founder', 'co-founder', 'entrepreneur', 'pitch', 'investor',
    'raise', 'billion', 'million', 'market cap', 'revenue',
  ],
  jobs: [
    'hiring', 'job', 'career', 'remote work', 'salary', 'interview',
    'resume', 'recruitment', 'position', 'developer job', 'engineer job',
    'work from home', 'freelance', 'contract', 'full-time', 'part-time',
  ],
  science: [
    'research', 'paper', 'study', 'physics', 'quantum', 'space',
    'nasa', 'biology', 'chemistry', 'climate', 'energy', 'solar',
    'battery', 'nuclear', 'genome', 'crispr', 'telescope',
    'satellite', 'mars', 'rocket', 'spacex', 'fusion', 'science',
  ],
  mobile: [
    'ios', 'android', 'iphone', 'ipad', 'samsung', 'pixel',
    'mobile', 'app store', 'play store', 'swift', 'kotlin',
    'flutter', 'react native', 'expo', 'apple', 'google play',
    'wearable', 'smartwatch', 'tablet',
  ],
  security: [
    'security', 'vulnerability', 'hack', 'breach', 'malware',
    'ransomware', 'phishing', 'encryption', 'zero-day', 'cve',
    'exploit', 'firewall', 'vpn', 'authentication', 'oauth',
    'cyber', 'ddos', 'privacy', 'surveillance', 'data leak',
    'password', 'infosec',
  ],
};

/**
 * Determine the best-fit category for an article based on its
 * title and description using keyword matching.
 *
 * @param {string} title   - Article title
 * @param {string} description - Article description / summary
 * @returns {string} One of the category enum values
 */
export function categorize(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();

  const scores = {};

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    scores[category] = 0;
    for (const keyword of keywords) {
      // Use word boundaries to prevent partial matches (e.g. 'trailer' matching 'ai')
      // Escape any special regex characters in the keyword
      const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedKeyword}\\b`);
      
      if (regex.test(text)) {
        scores[category]++;
      }
    }
  }

  // Find the category with the highest score
  let bestCategory = 'general';
  let bestScore = 0;

  for (const [category, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

export default categorize;
