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
  description: 'Match by what you love, not how you look. Find your people through shared interests.',
  keywords: ['social', 'interests', 'hobbies', 'community', 'gaming', 'bbq', 'startups', 'music'],
  openGraph: {
    title: 'Mesh',
    description: 'Find your people. Do your thing.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.variable}>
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
