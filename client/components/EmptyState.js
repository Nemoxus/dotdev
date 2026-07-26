'use client';

import styles from './EmptyState.module.css';

export default function EmptyState({
  icon,
  emoji,
  title = 'Nothing here yet',
  description = '',
  actionLabel,
  onAction,
  id = 'empty-state',
}) {
  return (
    <div className={styles.container} id={id}>
      <div className={styles.iconArea}>
        {emoji && <span className={styles.emoji}>{emoji}</span>}
        {icon && !emoji && <div className={styles.iconWrapper}>{icon}</div>}
      </div>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {actionLabel && onAction && (
        <button
          className={`btn btn-primary ${styles.actionBtn}`}
          onClick={onAction}
          id={`${id}-action`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
