'use client';

import { useState, useRef, useEffect } from 'react';
import { LogOut, Bookmark, User } from 'lucide-react';
import { useAuth } from '@/lib/contexts/AuthContext';
import Link from 'next/link';
import styles from './AuthButton.module.css';

export default function AuthButton() {
  const { user, isAuthenticated, signInWithGoogle, signOut, loading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignIn = () => {
    // Check if user has accepted terms
    const accepted = localStorage.getItem('dotdev-terms-accepted');
    if (!accepted) {
      setShowTerms(true);
    } else {
      signInWithGoogle();
    }
  };

  const handleTermsAccepted = async () => {
    localStorage.setItem('dotdev-terms-accepted', 'true');
    setShowTerms(false);
    await signInWithGoogle();
  };

  if (loading) {
    return <div className={`skeleton ${styles.avatarSkeleton}`} />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <button
          className={`btn btn-secondary btn-sm ${styles.signInBtn}`}
          onClick={handleSignIn}
          id="sign-in-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" className={styles.googleIcon}>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Sign in
        </button>

        {showTerms && (
          <TermsModalInline
            onAccept={handleTermsAccepted}
            onClose={() => setShowTerms(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className={styles.authContainer} ref={dropdownRef}>
      <button
        className={styles.avatarBtn}
        onClick={() => setDropdownOpen(!dropdownOpen)}
        aria-label="User menu"
        id="user-menu-btn"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'User'}
            className={styles.avatar}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className={styles.avatarPlaceholder}>
            {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
          </div>
        )}
      </button>

      {dropdownOpen && (
        <div className={styles.dropdown} id="user-dropdown">
          <div className={styles.dropdownHeader}>
            <span className={styles.dropdownName}>
              {user.displayName || 'User'}
            </span>
            <span className={styles.dropdownEmail}>{user.email}</span>
          </div>

          <hr className="divider" />

          <Link
            href="/bookmarks"
            className={styles.dropdownItem}
            onClick={() => setDropdownOpen(false)}
            id="dropdown-bookmarks"
          >
            <Bookmark size={15} />
            <span>Bookmarks</span>
          </Link>

          <button
            className={styles.dropdownItem}
            onClick={() => {
              setDropdownOpen(false);
              signOut();
            }}
            id="dropdown-signout"
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}

// Inline Terms Modal (used within AuthButton)
function TermsModalInline({ onAccept, onClose }) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} id="terms-modal">
        <div className={styles.modalLogo}>
          <span className={styles.modalLogoDot}>Dot</span>
          <span className={styles.modalLogoDev}>Dev</span>
        </div>

        <h3 className={styles.modalTitle}>Welcome to DotDev</h3>

        <div className={styles.modalBody}>
          <p>
            By continuing, you agree to our terms of service. We use your Google
            account information solely for authentication and personalization.
          </p>
          <ul className={styles.termsList}>
            <li>We store your email and display name for account identification</li>
            <li>Your reading preferences and bookmarks are saved to enhance your experience</li>
            <li>We use cookies for session management only</li>
            <li>Your data is never sold to third parties</li>
          </ul>
        </div>

        <label className={styles.checkboxLabel} id="terms-checkbox-label">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className={styles.checkbox}
            id="terms-checkbox"
          />
          <span>I agree to the Terms &amp; Conditions</span>
        </label>

        <button
          className={`btn btn-primary btn-lg ${styles.continueBtn}`}
          disabled={!agreed}
          onClick={onAccept}
          id="terms-continue-btn"
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
