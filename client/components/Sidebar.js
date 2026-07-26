'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Bookmark, Info, X, Newspaper, Bot, Code, Rocket, Briefcase, FlaskConical, Smartphone, ShieldCheck } from 'lucide-react';
import styles from './Sidebar.module.css';

const CATEGORIES = [
  { name: 'All', slug: 'all', Icon: Newspaper },
  { name: 'AI & ML', slug: 'ai', Icon: Bot },
  { name: 'Web Dev', slug: 'webdev', Icon: Code },
  { name: 'Startups', slug: 'startup', Icon: Rocket },
  { name: 'Jobs', slug: 'jobs', Icon: Briefcase },
  { name: 'Science', slug: 'science', Icon: FlaskConical },
  { name: 'Mobile', slug: 'mobile', Icon: Smartphone },
  { name: 'Security', slug: 'security', Icon: ShieldCheck },
];

export default function Sidebar({ isOpen, onClose, categoryCounts = {} }) {
  const pathname = usePathname();

  const isActive = (slug) => {
    if (slug === 'all') return pathname === '/';
    return pathname === `/category/${slug}`;
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className={styles.overlay} onClick={onClose} />}

      <aside
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}
        id="sidebar"
        role="navigation"
        aria-label="Category navigation"
      >
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarTitle}>Browse</span>
          <button
            className={`btn-icon ${styles.closeBtn}`}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.categoryList}>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={cat.slug === 'all' ? '/' : `/category/${cat.slug}`}
              className={`${styles.categoryItem} ${isActive(cat.slug) ? styles.categoryItemActive : ''}`}
              onClick={onClose}
              id={`sidebar-cat-${cat.slug}`}
            >
              <cat.Icon size={18} className={styles.categoryIcon} />
              <span className={styles.categoryName}>{cat.name}</span>
              {categoryCounts[cat.slug] !== undefined && (
                <span className={styles.categoryCount}>{categoryCounts[cat.slug]}</span>
              )}
            </Link>
          ))}
        </nav>

        <hr className="divider" style={{ margin: '12px 16px' }} />

        <div className={styles.sidebarFooter}>
          <Link
            href="/bookmarks"
            className={`${styles.categoryItem} ${pathname === '/bookmarks' ? styles.categoryItemActive : ''}`}
            onClick={onClose}
            id="sidebar-bookmarks"
          >
            <Bookmark size={16} className={styles.footerIcon} />
            <span className={styles.categoryName}>Bookmarks</span>
          </Link>
          <Link
            href="/about"
            className={`${styles.categoryItem} ${pathname === '/about' ? styles.categoryItemActive : ''}`}
            onClick={onClose}
            id="sidebar-about"
          >
            <Info size={16} className={styles.footerIcon} />
            <span className={styles.categoryName}>About</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

export { CATEGORIES };
