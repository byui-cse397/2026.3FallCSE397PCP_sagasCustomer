import './globals.css';
import Link from 'next/link';

import { contributeEnabled } from '@/lib/contribute-setting';

import favicon from '../../../../packages/brand/favicon-32.png';
import appleIcon from '../../../../packages/brand/apple-touch-icon.png';

export const metadata = {
  title: 'Sagas',
  description: 'A map-based archive of what people know about places.',
  icons: { icon: favicon.src, apple: appleIcon.src },
};

const FOOTER_LINK =
  'inline-flex min-h-11 items-center rounded text-brand-red underline focus-visible:ring-2 focus-visible:ring-brand-ink';

/**
 * The link to `/contribute` shows only where that page answers
 * (`src/lib/contribute-setting.ts`). Most pages are built ahead of time, so
 * there the setting is read during the build, which the deploy workflow gives
 * the same value as the Wrangler file.
 */
function SiteFooter() {
  return (
    <footer className="mx-auto flex max-w-3xl flex-wrap gap-x-6 border-t border-brand-ink/25 px-6 py-5 text-sm">
      <Link href="/terms" className={FOOTER_LINK}>
        Contributor terms
      </Link>
      {contributeEnabled() ? (
        <Link href="/contribute" className={FOOTER_LINK}>
          Contribute
        </Link>
      ) : null}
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
