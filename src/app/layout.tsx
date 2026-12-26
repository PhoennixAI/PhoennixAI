import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import AosInitializer from '@/components/AosInitializer';
import CookieConsentBanner from '@/components/CookieConsentBanner';

export const metadata: Metadata = {
  metadataBase: new URL('https://phoennixai.com'),
  title: 'PhoennixAI | Operational Intelligence System & Autonomous AI Workflows',
  description:
    'Scale your operations with AI precision. We engineer custom autonomous AI workflows that run 24/7, delivering measurable efficiency gains and guaranteed operational velocity.',
  keywords: [
    'Autonomous AI Workflows',
    'Operational Intelligence System',
    'Enterprise AI Transformation',
    'Custom LLM Fine-Tuning',
    'Private VPC AI',
    'Vector Data Intelligence',
    'PhoennixAI',
  ],
  authors: [{ name: 'PhoennixAI' }],
  openGraph: {
    title: 'PhoennixAI | Operational Intelligence System',
    description:
      'Scale your operations with AI precision. Eliminate bottlenecks with custom autonomous 24/7 AI workflows.',
    url: 'https://phoennixai.com',
    siteName: 'PhoennixAI',
    images: [
      {
        url: '/world-map1.png',
        width: 1137,
        height: 843,
        alt: 'PhoennixAI Global Operations Mesh',
      },
    ],
    locale: 'en_GB',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PhoennixAI | Operational Intelligence System',
    description:
      'Scale your operations with AI precision. Eliminate bottlenecks with custom autonomous 24/7 AI workflows.',
    images: ['/world-map1.png'],
  },
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#556970',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Agdasima:wght@400;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,400&family=JetBrains+Mono:wght@400;500;600&family=Fira+Code:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <AosInitializer />
        {children}
        <CookieConsentBanner />
      </body>
    </html>
  );
}
