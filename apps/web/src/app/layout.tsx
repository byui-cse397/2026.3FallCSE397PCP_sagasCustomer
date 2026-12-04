import './globals.css';
import Link from 'next/link';

import favicon from '../../../../packages/brand/favicon-32.png';
import appleIcon from '../../../../packages/brand/apple-touch-icon.png';

export const metadata = {
  title: 'Sagas',
  description: 'A map-based archive of what people know about places.',
  icons: { icon: favicon.src, apple: appleIcon.src },
};

function SiteFooter() {
  return (
    <footer className="mx-auto max-w-3xl border-t border-brand-ink/25 px-6 py-5 text-sm">
      <Link href="/terms" className="inline-flex min-h-11 items-center rounded text-brand-red underline focus-visible:ring-2 focus-visible:ring-brand-ink">
        Contributor terms
      </Link>
    </footer>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
