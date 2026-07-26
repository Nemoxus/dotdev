'use client';

import { useState, useCallback, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import ArticleCard from '@/components/ArticleCard';
import Skeleton from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { fetchBookmarks, deleteBookmark } from '@/lib/api';
import { useAuth } from '@/lib/contexts/AuthContext';
import { AlertTriangle, Bookmark as BookmarkIcon } from 'lucide-react';
import styles from './page.module.css';

export default function BookmarksPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadBookmarks = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const data = await fetchBookmarks();
      // The API should return the populated articles array
      const articles = data.map(bookmark => bookmark.articleId);
      setBookmarks(articles);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch bookmarks:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      loadBookmarks();
    }
  }, [authLoading, loadBookmarks]);

  const handleRemoveBookmark = useCallback(async (articleId) => {
    try {
      await deleteBookmark(articleId);
      setBookmarks((prev) => prev.filter(article => (article._id || article.id) !== articleId));
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <>
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div className="app-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className={`main-content ${styles.content}`}>
          <div className={styles.header}>
            <h1 className={styles.title}>Bookmarks</h1>
            <p className={styles.subtitle}>
              Your saved articles for later reading.
            </p>
          </div>

          {authLoading ? (
            <Skeleton count={3} />
          ) : !user ? (
            <div className={styles.authPrompt}>
              <h2>Sign in to view bookmarks</h2>
              <p>Sign in with your Google account to save articles and read them across all your devices.</p>
              {/* Optional: Add a sign-in button here that triggers your auth flow */}
            </div>
          ) : loading ? (
            <Skeleton count={4} />
          ) : error ? (
            <EmptyState
              icon={<AlertTriangle size={48} className="text-secondary" />}
              title="Something went wrong"
              description={error}
              actionLabel="Try again"
              onAction={() => loadBookmarks()}
            />
          ) : bookmarks.length === 0 ? (
            <EmptyState
              icon={<BookmarkIcon size={48} className="text-secondary" />}
              title="No bookmarks yet"
              description="Articles you bookmark will appear here so you can read them later."
            />
          ) : (
            <div className={styles.articleList}>
              {bookmarks.map((article, index) => (
                <ArticleCard
                  key={article._id || article.id || index}
                  article={article}
                  index={index}
                  onBookmark={() => {}} // Won't need this on bookmarks page
                  onRemoveBookmark={handleRemoveBookmark}
                  initialBookmarked={true}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
