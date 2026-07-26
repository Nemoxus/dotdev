'use client';

import { useState, useCallback } from 'react';
import { Flame, Zap, Lightbulb, Eye, Smile } from 'lucide-react';
import { reactToArticle } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import styles from './Reactions.module.css';

const REACTION_CONFIG = [
  { key: 'fire', Icon: Flame, label: 'Fire', activeColor: '#FF6B35' },
  { key: 'mindblown', Icon: Zap, label: 'Mind Blown', activeColor: '#A855F7' },
  { key: 'lightbulb', Icon: Lightbulb, label: 'Insightful', activeColor: '#EAB308' },
  { key: 'eyes', Icon: Eye, label: 'Watching', activeColor: '#3B82F6' },
  { key: 'funny', Icon: Smile, label: 'Funny', activeColor: '#10B981' },
];

export default function Reactions({ articleId, reactions = {} }) {
  const [counts, setCounts] = useState({
    fire: reactions.fire || 0,
    mindblown: reactions.mindblown || 0,
    lightbulb: reactions.lightbulb || 0,
    eyes: reactions.eyes || 0,
    funny: reactions.funny || 0,
  });
  const [reacted, setReacted] = useState({});
  const [animatingKey, setAnimatingKey] = useState(null);

  const handleReact = useCallback(
    async (key) => {
      // Optimistic UI update
      setAnimatingKey(key);
      setTimeout(() => setAnimatingKey(null), 500);

      const isRemoving = reacted[key];
      const action = isRemoving ? 'remove' : 'add';

      setReacted((prev) => ({ ...prev, [key]: !isRemoving }));
      setCounts((prev) => ({
        ...prev,
        [key]: Math.max(0, prev[key] + (isRemoving ? -1 : 1)),
      }));

      try {
        const data = await reactToArticle(articleId, key, action);
        if (data?.reactions) {
          setCounts(data.reactions);
        }
      } catch (err) {
        // Revert on error
        setReacted((prev) => ({ ...prev, [key]: isRemoving }));
        setCounts((prev) => ({
          ...prev,
          [key]: Math.max(0, prev[key] + (isRemoving ? 1 : -1)),
        }));
        console.error(`Failed to ${action} reaction:`, err);
      }
    },
    [articleId, reacted]
  );

  const totalReactions = Object.values(counts).reduce((sum, c) => sum + c, 0);

  return (
    <div className={styles.container}>
      <div className={styles.reactions}>
        {REACTION_CONFIG.map(({ key, Icon, label, activeColor }) => {
          const isActive = reacted[key];
          const isAnimating = animatingKey === key;
          const count = counts[key];

          return (
            <button
              key={key}
              className={`${styles.reactionBtn} ${isActive ? styles.reactionBtnActive : ''} ${isAnimating ? styles.reactionAnimate : ''}`}
              onClick={() => handleReact(key)}
              aria-label={`${label} (${count})`}
              title={label}
              style={isActive ? { '--reaction-color': activeColor } : {}}
              id={`reaction-${key}-${articleId}`}
            >
              <Icon
                size={14}
                className={styles.reactionIcon}
                style={isActive ? { color: activeColor } : {}}
              />
              {count > 0 && (
                <span
                  className={styles.reactionCount}
                  style={isActive ? { color: activeColor } : {}}
                >
                  {formatNumber(count)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {totalReactions > 0 && (
        <span className={styles.totalCount}>
          {formatNumber(totalReactions)} reaction{totalReactions !== 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}
