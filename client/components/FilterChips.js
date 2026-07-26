'use client';

import { useRef, useCallback, useEffect } from 'react';
import styles from './FilterChips.module.css';

const DEFAULT_FILTERS = [
  { key: 'all', label: 'All', emoji: null },
  { key: 'hot', label: 'Hot', emoji: '🔥' },
  { key: 'latest', label: 'Latest', emoji: '⏰' },
];

const SOURCE_FILTERS = [
  { key: 'hackernews', label: 'Hacker News', emoji: null },
  { key: 'reddit', label: 'Reddit', emoji: null },
  { key: 'devto', label: 'DEV.to', emoji: null },
  { key: 'github', label: 'GitHub', emoji: null },
  { key: 'producthunt', label: 'Product Hunt', emoji: null },
];

export default function FilterChips({ activeFilter = 'all', onFilterChange }) {
  const scrollRef = useRef(null);

  const filters = [...DEFAULT_FILTERS, ...SOURCE_FILTERS];

  const handleClick = useCallback(
    (key) => {
      onFilterChange?.(key);
    },
    [onFilterChange]
  );

  // Scroll active chip into view
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector(`[data-filter="${activeFilter}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeFilter]);

  return (
    <div className={styles.filterContainer} id="filter-chips">
      <div className={styles.filterScroll} ref={scrollRef}>
        {filters.map((filter) => (
          <button
            key={filter.key}
            data-filter={filter.key}
            className={`${styles.chip} ${activeFilter === filter.key ? styles.chipActive : ''}`}
            onClick={() => handleClick(filter.key)}
            id={`filter-${filter.key}`}
          >
            {filter.emoji && <span className={styles.chipEmoji}>{filter.emoji}</span>}
            <span>{filter.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
