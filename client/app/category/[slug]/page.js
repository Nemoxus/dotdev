'use client';

import { useState, useCallback, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Newspaper, AlertTriangle, Inbox } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar, { CATEGORIES } from '@/components/Sidebar';
import ArticleCard from '@/components/ArticleCard';
import Skeleton from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { fetchArticles, createBookmark, deleteBookmark } from '@/lib/api';
import styles from './page.module.css';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug;

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const category = CATEGORIES.find((c) => c.slug === slug);
  const categoryName = category?.name || slug;
  const CategoryIcon = category?.Icon || Newspaper;

  const loadArticles = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        const params = {
          page: pageNum,
          limit: 15,
          category: slug,
        };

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
    [slug, searchTerm]
  );

  useEffect(() => {
    setPage(1);
    loadArticles(1);
  }, [loadArticles]);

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
    try { await createBookmark(articleId); } catch (err) { console.error(err); }
  }, []);

  const handleRemoveBookmark = useCallback(async (articleId) => {
    try { await deleteBookmark(articleId); } catch (err) { console.error(err); }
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

        <main className={`main-content ${styles.content}`}>
          {/* Breadcrumb */}
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>Home</Link>
            <ChevronRight size={14} className={styles.breadcrumbSep} />
            <span className={styles.breadcrumbCurrent}>{categoryName}</span>
          </nav>

          <div className={styles.header}>
            <div className={styles.headerIconWrapper}>
              <CategoryIcon size={48} className={styles.headerIcon} />
            </div>
            <div>
              <h1 className={styles.title}>{categoryName}</h1>
              <p className={styles.subtitle}>
                Latest articles in {categoryName.toLowerCase()}
              </p>
            </div>
          </div>

          {loading ? (
            <Skeleton count={5} />
          ) : error ? (
            <EmptyState
              icon={<AlertTriangle size={48} />}
              title="Something went wrong"
              description={error}
              actionLabel="Try again"
              onAction={() => loadArticles(1)}
            />
          ) : articles.length === 0 ? (
            <EmptyState
              icon={<Inbox size={48} />}
              title={`No ${categoryName} articles`}
              description="No articles found in this category yet. Check back later!"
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
                    className={`btn btn-secondary`}
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    id="category-load-more"
                  >
                    {loadingMore ? 'Loading…' : 'Load more'}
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
