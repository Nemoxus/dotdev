'use client';

import { useState, useCallback, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import ArticleCard from '@/components/ArticleCard';
import FilterChips from '@/components/FilterChips';
import Skeleton from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { fetchArticles, createBookmark, deleteBookmark } from '@/lib/api';
import styles from './page.module.css';

export default function HomePage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadArticles = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        const params = { page: pageNum, limit: 15 };

        if (activeFilter === 'hot') params.sort = 'score';
        else if (activeFilter === 'latest') params.sort = 'date';
        else if (!['all', 'hot', 'latest'].includes(activeFilter)) {
          params.source = activeFilter;
        }

        if (searchTerm) params.search = searchTerm;

        const data = await fetchArticles(params);
        const newArticles = data?.articles || data || [];

        if (append) {
          setArticles((prev) => [...prev, ...newArticles]);
        } else {
          setArticles(newArticles);
        }

        setHasMore(newArticles.length >= 15);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch articles:', err);
        setError(err.message);
        if (!append) setArticles([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeFilter, searchTerm]
  );

  useEffect(() => {
    setPage(1);
    loadArticles(1);
  }, [loadArticles]);

  const handleFilterChange = useCallback((filter) => {
    setActiveFilter(filter);
    setPage(1);
  }, []);

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
    setPage(1);
  }, []);

  const handleLoadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadArticles(nextPage, true);
  }, [page, loadArticles]);

  const handleBookmark = useCallback(async (articleId) => {
    try {
      await createBookmark(articleId);
    } catch (err) {
      console.error('Failed to bookmark:', err);
    }
  }, []);

  const handleRemoveBookmark = useCallback(async (articleId) => {
    try {
      await deleteBookmark(articleId);
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
    }
  }, []);

  return (
    <>
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
        onSearch={handleSearch}
      />

      <div className="app-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className={`main-content ${styles.feedContent}`}>
          <div className={styles.feedHeader}>
            <h1 className={styles.feedTitle}>Your Feed</h1>
            <p className={styles.feedSubtitle}>
              The latest from across the dev world
            </p>
          </div>

          <FilterChips
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
          />

          {loading ? (
            <Skeleton count={5} />
          ) : error ? (
            <EmptyState
              emoji="⚠️"
              title="Something went wrong"
              description={error}
              actionLabel="Try again"
              onAction={() => loadArticles(1)}
              id="error-state"
            />
          ) : articles.length === 0 ? (
            <EmptyState
              emoji="📭"
              title="No articles found"
              description={
                searchTerm
                  ? `No results for "${searchTerm}". Try a different search.`
                  : 'No articles available right now. Check back soon!'
              }
              id="empty-articles"
            />
          ) : (
            <>
              <div className={styles.articleList}>
                {articles.map((article, index) => (
                  <ArticleCard
                    key={article._id || article.id || index}
                    article={article}
                    index={index}
                    onBookmark={handleBookmark}
                    onRemoveBookmark={handleRemoveBookmark}
                  />
                ))}
              </div>

              {hasMore && (
                <div className={styles.loadMoreContainer}>
                  <button
                    className={`btn btn-secondary ${styles.loadMoreBtn}`}
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    id="load-more-btn"
                  >
                    {loadingMore ? (
                      <span className={styles.loadingDots}>Loading…</span>
                    ) : (
                      'Load more articles'
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </>
  );
}
