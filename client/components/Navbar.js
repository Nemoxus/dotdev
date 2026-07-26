'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Menu, X, Hexagon } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import AuthButton from './AuthButton';
import SearchBar from './SearchBar';
import styles from './Navbar.module.css';

export default function Navbar({ onToggleSidebar, sidebarOpen, onSearch }) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className={styles.navbar} id="navbar">
      <nav className={styles.navInner}>
        {/* Left: Logo + Hamburger */}
        <div className={styles.navLeft}>
          <button
            className={`btn-icon ${styles.hamburger}`}
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            id="sidebar-toggle"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <a href="/" className={styles.logo} id="nav-logo">
            <div className={styles.logoIcon}>
              <Hexagon size={24} strokeWidth={2} />
            </div>
            <span className={styles.logoText}>
              <span className={styles.logoDot}>Dot</span>
              <span className={styles.logoDev}>Dev</span>
            </span>
          </a>
        </div>

        {/* Center: Search */}
        <div className={`${styles.navCenter} ${mobileSearchOpen ? styles.navCenterMobileOpen : ''}`}>
          <SearchBar onSearch={onSearch} id="nav-search" />
          <button
            className={`btn-icon ${styles.mobileSearchClose}`}
            onClick={() => setMobileSearchOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Right: Actions */}
        <div className={styles.navRight}>
          <button
            className={`btn-icon ${styles.mobileSearchBtn}`}
            onClick={() => setMobileSearchOpen(true)}
            aria-label="Search"
            id="mobile-search-toggle"
          >
            <Search size={18} />
          </button>
          <ThemeToggle />
          <AuthButton />
        </div>
      </nav>
    </header>
  );
}
