import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

export const metadata = {
  title: 'DotDev — Your Daily Dev Digest',
  description:
    'Stay ahead of the curve with DotDev — your automated tech newsletter aggregator. Curated articles from Hacker News, Reddit, DEV.to, and more.',
  keywords: ['tech news', 'developer', 'newsletter', 'hacker news', 'programming', 'web development'],
  authors: [{ name: 'DotDev' }],
  icons: {
    icon: '/icon.svg',
  },
  openGraph: {
    title: 'DotDev — Your Daily Dev Digest',
    description: 'Curated tech articles from across the web, delivered daily.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('dotdev-theme');
                  if (!theme) {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
