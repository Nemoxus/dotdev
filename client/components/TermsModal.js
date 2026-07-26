'use client';

import { useState } from 'react';
import { Hexagon } from 'lucide-react';
import styles from './TermsModal.module.css';

export default function TermsModal({ onAccept, onClose }) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={styles.overlay} onClick={onClose} id="terms-modal-overlay">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} id="terms-modal-standalone">
        <div className={styles.logoSection}>
          <Hexagon size={32} className={styles.logoIcon} />
          <div className={styles.logoText}>
            <span className={styles.logoDot}>Dot</span>
            <span className={styles.logoDev}>Dev</span>
          </div>
        </div>

        <h2 className={styles.title}>Terms &amp; Conditions</h2>

        <div className={styles.content}>
          <section className={styles.section}>
            <h4>Privacy</h4>
            <p>
              We collect only essential information (email, display name, profile photo)
              from your Google account for authentication. Your data is encrypted and
              stored securely.
            </p>
          </section>

          <section className={styles.section}>
            <h4>Data Usage</h4>
            <p>
              Your reading preferences and bookmarks help us personalize your feed.
              We never sell or share your personal data with third parties.
            </p>
          </section>

          <section className={styles.section}>
            <h4>Cookies</h4>
            <p>
              We use cookies solely for session management and theme preferences.
              No tracking cookies are used.
            </p>
          </section>
        </div>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className={styles.checkbox}
            id="terms-agree-checkbox"
          />
          <span>I agree to the Terms &amp; Conditions</span>
        </label>

        <button
          className={`btn btn-primary btn-lg ${styles.acceptBtn}`}
          disabled={!agreed}
          onClick={() => {
            onAccept?.();
          }}
          id="terms-accept-btn"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
