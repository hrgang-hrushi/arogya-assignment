import React from 'react';
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Arogya Spam Sentinel — Spam Call Reporting & Rollup Platform',
  description: 'Scalable spam call reporting, real-time trigger rollups, and role-based categorization system.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main className="min-h-screen p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
