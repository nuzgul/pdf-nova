import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

/** Marketing layout: Stitch homepage header + footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="bg-surface w-full flex-1 pt-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
