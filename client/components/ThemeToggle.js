'use client';

import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/contexts/ThemeContext';
import styles from './ThemeToggle.module.css';

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  if (!mounted) return <div className={styles.placeholder} />;

  return (
    <button
      className={`btn-icon ${styles.toggle}`}
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      id="theme-toggle"
    >
      <div className={`${styles.iconWrapper} ${theme === 'dark' ? styles.rotated : ''}`}>
        {theme === 'light' ? (
          <Sun size={18} className={styles.icon} />
        ) : (
          <Moon size={18} className={styles.icon} />
        )}
      </div>
    </button>
  );
}
