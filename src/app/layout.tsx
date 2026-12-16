import type { Metadata, Viewport } from 'next';
import { Inter, Anton, Cormorant_Garamond } from 'next/font/google';
import { AnalyticsScripts } from '@/components/AnalyticsScripts';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

const anton = Anton({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-anton',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MIG Apparel — Katalog Edisi Ramadan & Lebaran',
  description: 'Katalog etalase gantungan baju 3D interaktif MIG Digital Printing edisi Ramadan & Lebaran. Custom kaos keluarga, kaos THR, jersey bukber, dan kemeja seragam.',
  icons: {
    icon: [
      { url: '/logo.svg', type: 'image/svg+xml' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/logo.svg',
    apple: '/logo.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${anton.variable} ${cormorant.variable}`}>
      <body className="min-h-screen bg-page text-ink antialiased font-sans">
        <AnalyticsScripts />
        {children}
      </body>
    </html>
  );
}
