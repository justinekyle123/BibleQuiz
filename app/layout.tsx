import type { Metadata } from 'next';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { AuthProvider } from '@/components/AuthProvider';
import { LanguageProvider } from '@/components/LanguageProvider';
import ErrorBoundary from '@/components/ErrorBoundary';

export const metadata: Metadata = {
  title: 'SelahQuest — Bible Quiz & 3D Multiplayer Arena',
  description:
    'A vibrant Bible quiz arena with live multiplayer rooms, a global leaderboard, customizable 3D characters, and daily Scripture challenges.',
  openGraph: {
    title: 'SelahQuest — Bible Quiz & 3D Multiplayer Arena',
    description:
      'A vibrant Bible quiz arena with live multiplayer rooms, a global leaderboard, customizable 3D characters, and daily Scripture challenges.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SelahQuest — Bible Quiz & 3D Multiplayer Arena',
    description:
      'A vibrant Bible quiz arena with live multiplayer rooms, a global leaderboard, customizable 3D characters, and daily Scripture challenges.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <ErrorBoundary>
          <LanguageProvider>
            <AuthProvider>{children}</AuthProvider>
          </LanguageProvider>
        </ErrorBoundary>
        </body>
      </html>
    </ClerkProvider>
  );
}
