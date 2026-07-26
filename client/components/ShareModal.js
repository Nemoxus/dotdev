'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { X, Copy, Check, Send, Briefcase, Link2, Hexagon } from 'lucide-react';
import { getSourceIcon, timeAgo } from '@/lib/utils';
import styles from './ShareModal.module.css';

export default function ShareModal({ article, isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const modalRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Close on backdrop click
  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === modalRef.current) onClose();
    },
    [onClose]
  );

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(article.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = article.url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [article.url]);

  const shareToTwitter = useCallback(() => {
    const text = encodeURIComponent(`${article.title}\n\nvia @DotDevNews`);
    const url = encodeURIComponent(article.url);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener');
  }, [article]);

  const shareToLinkedIn = useCallback(() => {
    const url = encodeURIComponent(article.url);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener');
  }, [article]);

  const source = getSourceIcon(article.source);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} ref={modalRef} onClick={handleBackdropClick}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Share article">
        {/* Header */}
        <div className={styles.header}>
          <h3 className={styles.headerTitle}>Share Article</h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Share Card Preview */}
        <div className={styles.cardPreview}>
          <div className={styles.cardBranding}>
            <Hexagon size={16} className={styles.cardLogo} />
            <span className={styles.cardBrandName}>DotDev</span>
          </div>
          <h4 className={styles.cardTitle}>{article.title}</h4>
          {article.description && (
            <p className={styles.cardDescription}>
              {article.description.length > 120
                ? article.description.slice(0, 120) + '…'
                : article.description}
            </p>
          )}
          <div className={styles.cardMeta}>
            <span
              className={styles.cardSourceBadge}
              style={{ backgroundColor: source.color }}
            >
              {source.initial}
            </span>
            <span className={styles.cardSourceName}>{source.name}</span>
            <span className={styles.cardDot}>·</span>
            <span>{timeAgo(article.publishedAt || article.createdAt)}</span>
          </div>
        </div>

        {/* Share Actions */}
        <div className={styles.actions}>
          <button
            className={`${styles.actionBtn} ${styles.copyBtn}`}
            onClick={copyLink}
            id="share-copy-link"
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>

          <button
            className={`${styles.actionBtn} ${styles.twitterBtn}`}
            onClick={shareToTwitter}
            id="share-twitter"
          >
            <Send size={18} />
            <span>X (Twitter)</span>
          </button>

          <button
            className={`${styles.actionBtn} ${styles.linkedinBtn}`}
            onClick={shareToLinkedIn}
            id="share-linkedin"
          >
            <Briefcase size={18} />
            <span>LinkedIn</span>
          </button>
        </div>

        {/* Article URL */}
        <div className={styles.urlBar}>
          <Link2 size={14} className={styles.urlIcon} />
          <span className={styles.urlText}>{article.url}</span>
        </div>
      </div>
    </div>
  );
}
