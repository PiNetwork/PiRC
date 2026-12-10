import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { EcosystemProvider } from '@/lib/ecosystem-context';
import { Navbar } from '@/components/Navbar';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { AIBankerChat } from '@/components/AIBankerChat';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Footer } from '@/components/Footer';

export const viewport: Viewport = {
  themeColor: '#D4AF37',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'KOSASIH — Super Intelligence Financial System for Pi Network',
  description:
    'The Global Super Intelligence, Hyper-Intelligence & Fully Autonomous Financial System for Pi Network. Built by KOSASIH for 100M+ Pioneers.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'KOSASIH Pi',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#F9C80E" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="PiRC" />
      </head>
      <body className="min-h-screen bg-[#090B10] text-gray-100 font-sans antialiased">
        <Script src="https://sdk.minepi.com/pi-sdk.js" strategy="afterInteractive" />
        <EcosystemProvider>
          <OfflineIndicator />
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">{children}</main>
          <AIBankerChat />
          <MobileBottomNav />
          <Footer />
        </EcosystemProvider>
      </body>
    </html>
  );
}
