import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

/** Marketing layout: Stitch homepage header + footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <SiteHeader />
      <main id="main" className="w-full flex-1 bg-surface pt-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
