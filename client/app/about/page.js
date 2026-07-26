'use client';

import { useState } from 'react';
import { Hexagon, Code, Database, Server, Palette, Lock, User, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import styles from './page.module.css';

export default function AboutPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div className="app-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className={`main-content ${styles.content}`}>
          <div className={styles.header}>
            <div className={styles.logo}>
              <Hexagon className={styles.icon} size={40} fill="currentColor" />
              <span>
                <span className={styles.dot}>Dot</span>
                <span className={styles.dev}>Dev</span>
              </span>
            </div>
            <p className={styles.subtitle}>
              Your automated, minimal tech newsletter aggregator.
            </p>
          </div>

          <div className={styles.section}>
            <h2>What is DotDev?</h2>
            <p>
              DotDev is a self-sustaining newsletter platform that aggregates the latest tech, AI, and job news from across the internet into a clean, Notion-inspired interface.
            </p>
            <p>
              Instead of checking five different websites, DotDev brings the best stories from Hacker News, Reddit, Dev.to, TechCrunch, and more directly to you. It runs entirely on free tiers, using smart scraping and auto-cleanup mechanisms.
            </p>
          </div>

          <div className={styles.section}>
            <h2>How it Works</h2>
            <p>
              Every 30 minutes, our backend scraper engine checks multiple data sources for new content. We parse JSON APIs and RSS feeds, deduplicate the articles, categorize them automatically, and store them for 7 days.
            </p>
            
            <div className={styles.sourcesList}>
              <div className={styles.sourceItem}>
                <div className={styles.sourceBadge} style={{ backgroundColor: '#FF6600' }}>Y</div>
                Hacker News
              </div>
              <div className={styles.sourceItem}>
                <div className={styles.sourceBadge} style={{ backgroundColor: '#FF4500' }}>R</div>
                Reddit
              </div>
              <div className={styles.sourceItem}>
                <div className={styles.sourceBadge} style={{ backgroundColor: '#0A0A0A' }}>DEV</div>
                Dev.to
              </div>
              <div className={styles.sourceItem}>
                <div className={styles.sourceBadge} style={{ backgroundColor: '#0A9E01' }}>TC</div>
                TechCrunch
              </div>
              <div className={styles.sourceItem}>
                <div className={styles.sourceBadge} style={{ backgroundColor: '#333333' }}>GH</div>
                GitHub Trending
              </div>
              <div className={styles.sourceItem}>
                <div className={styles.sourceBadge} style={{ backgroundColor: '#2383E2' }}>💼</div>
                Remotive Jobs
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h2>Tech Stack</h2>
            <div className={styles.techStack}>
              <div className={styles.techItem}>
                <Palette size={24} />
                <span>Next.js 14</span>
              </div>
              <div className={styles.techItem}>
                <Server size={24} />
                <span>Express.js</span>
              </div>
              <div className={styles.techItem}>
                <Database size={24} />
                <span>MongoDB</span>
              </div>
              <div className={styles.techItem}>
                <Lock size={24} />
                <span>Firebase Auth</span>
              </div>
              <div className={styles.techItem}>
                <Code size={24} />
                <span>Lucide Icons</span>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h2>Creator</h2>
            <p>
              Designed and built by Shreejata Gupta.
            </p>
            <div style={{ marginTop: 'var(--space-4)' }}>
              <a 
                href="https://www.linkedin.com/in/shreejata-gupta-385055275/" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.linkedinBtn}
              >
                <User size={16} />
                <span>Connect on LinkedIn</span>
                <ExternalLink size={14} style={{ marginLeft: 'var(--space-1)', opacity: 0.7 }} />
              </a>
            </div>
          </div>

          <div className={styles.footer}>
            <p>Built as a free, open-source project.</p>
            <p>&copy; {new Date().getFullYear()} DotDev</p>
          </div>
        </main>
      </div>
    </>
  );
}
