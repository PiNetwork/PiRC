import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { EcosystemProvider } from '@/lib/ecosystem-context';
import { Navbar } from '@/components/Navbar';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { AIBankerChat } from '@/components/AIBankerChat';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Footer } from '@/components/Footer';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-mono',
});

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
    <html lang="en" className={`${jakarta.variable} ${jetbrainsMono.variable} dark`}>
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
