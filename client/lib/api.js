import { auth } from './firebase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Get the current user's Firebase auth token
 */
async function getAuthToken() {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

/**
 * Base fetch wrapper with auth and error handling
 */
async function apiFetch(endpoint, options = {}) {
  const token = await getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) return null;

    return await response.json();
  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('Network error — please check your connection');
    }
    throw error;
  }
}

/**
 * Fetch articles with optional filters
 * @param {Object} params - { category, source, sort, search, page, limit }
 */
export async function fetchArticles(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });

  const query = searchParams.toString();
  return apiFetch(`/articles${query ? `?${query}` : ''}`);
}

/**
 * Fetch a single article by ID
 */
export async function fetchArticle(id) {
  return apiFetch(`/articles/${id}`);
}

/**
 * Fetch available categories
 */
export async function fetchCategories() {
  return apiFetch('/categories');
}

/**
 * Fetch available sources
 */
export async function fetchSources() {
  return apiFetch('/sources');
}

/**
 * Create a bookmark for an article
 */
export async function createBookmark(articleId) {
  return apiFetch('/bookmarks', {
    method: 'POST',
    body: JSON.stringify({ articleId }),
  });
}

/**
 * Delete a bookmark
 */
export async function deleteBookmark(articleId) {
  return apiFetch(`/bookmarks/${articleId}`, {
    method: 'DELETE',
  });
}

/**
 * Fetch all bookmarks for the current user
 */
export async function fetchBookmarks() {
  return apiFetch('/bookmarks');
}

/**
 * Sync user data with the backend after sign-in
 */
export async function syncUser(data) {
  return apiFetch('/users/sync', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Update user preferences
 */
export async function updatePreferences(data) {
  return apiFetch('/users/preferences', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/**
 * Fetch the current user's profile
 */
export async function fetchUserProfile() {
  return apiFetch('/users/profile');
}

/**
 * React to an article
 * @param {string} articleId
 * @param {string} reaction - 'fire' | 'mindblown' | 'lightbulb' | 'eyes' | 'funny'
 * @param {string} action - 'add' | 'remove'
 */
export async function reactToArticle(articleId, reaction, action = 'add') {
  return apiFetch(`/articles/${articleId}/react`, {
    method: 'POST',
    body: JSON.stringify({ reaction, action }),
  });
}
