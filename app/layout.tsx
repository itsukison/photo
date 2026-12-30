import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Suspense } from 'react';
import SocialVisit from '@/components/SocialVisit';
import { AuthProvider } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import {
  SITE_URL,
  SITE_NAME,
  STUDIO,
  DEFAULT_OG,
  DEFAULT_TWITTER,
  studioJsonLd,
} from '@/lib/seo';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: '@ Studio ON — Tokyo Photoshoot Studio | Shibuya & Shinjuku',
    template: '%s | @ Studio ON Tokyo',
  },
  description: STUDIO.description,
  applicationName: SITE_NAME,
  authors: [{ name: STUDIO.legalName }],
  generator: 'Next.js',
  category: 'Photography',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    ...DEFAULT_OG,
    url: SITE_URL,
    title: '@ Studio ON — Tokyo Photoshoot Studio',
    description: STUDIO.description,
  },
  twitter: {
    ...DEFAULT_TWITTER,
    title: '@ Studio ON — Tokyo Photoshoot Studio',
    description: STUDIO.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
    shortcut: '/logo.png',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#fcfcfc',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased" suppressHydrationWarning>
        <JsonLd data={studioJsonLd()} />
        <AuthProvider>
          {process.env.SOCIAL_TRACKING === 'true' && <Suspense fallback={null}><SocialVisit /></Suspense>}
          <Navbar />
          <div className="flex flex-col min-h-screen">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
