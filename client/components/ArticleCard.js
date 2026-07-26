'use client';

import { useState, useCallback } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Share2 } from 'lucide-react';
import { timeAgo, formatNumber, getSourceIcon } from '@/lib/utils';
import { useAuth } from '@/lib/contexts/AuthContext';
import Reactions from './Reactions';
import ShareModal from './ShareModal';
import styles from './ArticleCard.module.css';

export default function ArticleCard({
  article,
  index = 0,
  isBookmarked = false,
  onBookmark,
  onRemoveBookmark,
}) {
  const { isAuthenticated } = useAuth();
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [animating, setAnimating] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const source = getSourceIcon(article.source);

  const handleBookmark = useCallback(
    async (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (!isAuthenticated) return;

      setAnimating(true);
      setTimeout(() => setAnimating(false), 400);

      if (bookmarked) {
        setBookmarked(false);
        onRemoveBookmark?.(article._id || article.id);
      } else {
        setBookmarked(true);
        onBookmark?.(article._id || article.id);
      }
    },
    [bookmarked, isAuthenticated, article, onBookmark, onRemoveBookmark]
  );

  const handleShare = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setShareOpen(true);
  }, []);

  const staggerDelay = Math.min(index * 60, 300);

  return (
    <>
      <article
        className={styles.card}
        style={{ animationDelay: `${staggerDelay}ms` }}
        id={`article-card-${article._id || article.id || index}`}
      >
        <div className={styles.cardContent}>
          {/* Source Badge */}
          <div className={styles.sourceRow}>
            <span
              className={styles.sourceBadge}
              style={{ backgroundColor: source.color }}
            >
              {source.initial}
            </span>
            <span className={styles.sourceName}>{source.name}</span>
            <span className={styles.metaDot}>·</span>
            <span className={styles.metaTime}>{timeAgo(article.publishedAt || article.createdAt)}</span>
            {article.score !== undefined && article.score !== null && (
              <>
                <span className={styles.metaDot}>·</span>
                <span className={styles.metaScore}>
                  {formatNumber(article.score)} pts
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.title}
            id={`article-title-${article._id || article.id || index}`}
          >
            {article.title}
            <ExternalLink size={13} className={styles.externalIcon} />
          </a>

          {/* Summary */}
          {article.summary && (
            <p className={styles.summary}>{article.summary}</p>
          )}

          {/* Reactions */}
          <Reactions
            articleId={article._id || article.id}
            reactions={article.reactions}
          />

          {/* Tags + Actions */}
          <div className={styles.cardFooter}>
            <div className={styles.tags}>
              {article.tags?.slice(0, 4).map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                </span>
              ))}
              {article.category && !article.tags?.length && (
                <span className={styles.tag}>{article.category}</span>
              )}
            </div>

            <div className={styles.footerActions}>
              {/* Share Button */}
              <button
                className={styles.shareBtn}
                onClick={handleShare}
                aria-label="Share article"
                title="Share"
                id={`share-btn-${article._id || article.id || index}`}
              >
                <Share2 size={16} />
              </button>

              {/* Bookmark Button */}
              {isAuthenticated && (
                <button
                  className={`${styles.bookmarkBtn} ${bookmarked ? styles.bookmarkBtnActive : ''} ${animating ? styles.bookmarkAnimate : ''}`}
                  onClick={handleBookmark}
                  aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                  id={`bookmark-btn-${article._id || article.id || index}`}
                >
                  {bookmarked ? (
                    <BookmarkCheck size={18} />
                  ) : (
                    <Bookmark size={18} />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Share Modal */}
      <ShareModal
        article={article}
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
      />
    </>
  );
}
