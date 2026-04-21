import type { Metadata } from 'next';
import { fraunces, manrope } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Food Calculator — Track what you eat',
  description: 'A quiet, thoughtful calorie and macro tracker. Quick-add, describe in words, or snap a photo.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-cream-100 text-ink antialiased">
        <div className="page-grain" aria-hidden />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
