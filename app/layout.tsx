import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mesh — Find your people. Do your thing.',
  description: 'Match por intereses reales. Cannabis, gaming, BBQ, startups, LGBTQ+, desarrollo humano y más.',
  keywords: ['social', 'intereses', 'comunidad', 'gaming', 'bbq', 'startups', 'cannabis', 'música', 'LGBTQ+', 'México'],
  openGraph: {
    title: 'Mesh — Find your people. Do your thing.',
    description: 'Match por intereses reales. Cannabis, gaming, BBQ, startups, LGBTQ+, desarrollo humano y más.',
    type: 'website',
    images: [{ url: 'https://mesh-smoky.vercel.app/og-image.png' }],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#7c3aed" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta property="og:title" content="Mesh — Find your people. Do your thing." />
        <meta property="og:description" content="Match por intereses reales. Cannabis, gaming, BBQ, startups, LGBTQ+, desarrollo humano y más." />
        <meta property="og:image" content="https://mesh-smoky.vercel.app/og-image.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="bg-mesh-bg text-mesh-text font-sans antialiased">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#1A1A26',
              color: '#F0F0FF',
              border: '1px solid #2A2A3A',
              borderRadius: '16px',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              iconTheme: {
                primary: '#7C3AED',
                secondary: '#F0F0FF',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
