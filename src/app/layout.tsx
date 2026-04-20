import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Spatial Sound OS',
  description: 'Immersive spatial sound environment with 80+ procedural sounds, AI-powered mixing, and royalty-free music streaming',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-bg text-zinc-200 antialiased">
        {children}
      </body>
    </html>
  );
}
