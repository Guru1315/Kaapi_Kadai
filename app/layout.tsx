import './globals.css';
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Abril_Fatface, Baloo_Thambi_2, Courier_Prime, Yellowtail } from 'next/font/google';
import { ToastProvider } from './_components/Toast';

// Fonts are downloaded at build time and served from our own domain, so the
// Content-Security-Policy can stay 'self'-only.
const display = Abril_Fatface({ weight: '400', subsets: ['latin'], variable: '--f-display', display: 'swap' });
const body = Baloo_Thambi_2({ subsets: ['latin', 'tamil'], variable: '--f-body', display: 'swap' });
const mono = Courier_Prime({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-mono', display: 'swap' });
const script = Yellowtail({ weight: '400', subsets: ['latin'], variable: '--f-script', display: 'swap' });

export const metadata: Metadata = {
  title: 'Kaapi Kadai · காப்பி கடை',
  description: 'Filter coffee, brass tumblers and tiffin from a 1983 Madras coffee shop.',
};

export const viewport: Viewport = { themeColor: '#1d4a39' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${script.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
