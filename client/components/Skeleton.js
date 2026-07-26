'use client';

import styles from './Skeleton.module.css';

function SkeletonCard() {
  return (
    <div className={styles.card}>
      {/* Source row */}
      <div className={styles.sourceRow}>
        <div className={`skeleton ${styles.sourceBadge}`} />
        <div className={`skeleton ${styles.sourceText}`} />
        <div className={`skeleton ${styles.metaText}`} />
      </div>

      {/* Title */}
      <div className={`skeleton ${styles.titleLine1}`} />
      <div className={`skeleton ${styles.titleLine2}`} />

      {/* Summary */}
      <div className={styles.summaryBlock}>
        <div className={`skeleton ${styles.summaryLine}`} />
        <div className={`skeleton ${styles.summaryLine}`} />
        <div className={`skeleton ${styles.summaryLineShort}`} />
      </div>

      {/* Tags */}
      <div className={styles.tagsRow}>
        <div className={`skeleton ${styles.tagPill}`} />
        <div className={`skeleton ${styles.tagPill}`} />
        <div className={`skeleton ${styles.tagPillShort}`} />
      </div>
    </div>
  );
}

export default function Skeleton({ count = 5 }) {
  return (
    <div className={styles.skeletonList} aria-label="Loading articles" role="status">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
