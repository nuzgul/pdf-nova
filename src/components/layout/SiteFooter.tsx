import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Icon } from '@/components/icons/Icon';
import { FOOTER_COLUMNS, LEGAL_LINKS } from '@/config/navigation';
import { siteConfig } from '@/config/site';

/**
 * Site footer — Stitch homepage footer. Compliance badges and status claims in
 * the Stitch mock (SOC-2, ISO 27001, "All Systems Operational") are replaced
 * with statements that are true for this product today.
 */
export function SiteFooter() {
  return (
    <footer className="w-full bg-surface-container-low py-8 shadow-[0_-1px_6px_rgba(0,0,0,0.02)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
          <div className="col-span-2 flex flex-col gap-2">
            <div className="flex items-center">
              <BrandLogo height={28} />
              <span className="sr-only">{siteConfig.name}</span>
            </div>
            <p className="max-w-sm text-body-sm text-on-surface-variant">
              Online PDF tools for editing, converting, organizing and understanding documents. Core tools run
              entirely in your browser.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-high px-2 py-1 text-label-sm text-on-surface">
                <Icon name="devices" size={14} className="text-tertiary" />
                Browser-based processing
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-high px-2 py-1 text-label-sm text-on-surface">
                <Icon name="lock" size={14} className="text-primary" />
                No sign-up required
              </span>
            </div>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-1.5">
              <h2 className="text-section-header tracking-wider text-on-surface-variant uppercase">
                {column.title}
              </h2>
              {column.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-body-sm text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-3 pt-4 text-on-surface-variant sm:flex-row">
          <span className="text-body-sm">
            © {new Date().getFullYear()} {siteConfig.legalName}. All rights reserved.
          </span>
          <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-body-sm">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-on-surface">
                {link.label}
              </Link>
            ))}
          </nav>
          <span className="flex items-center gap-1 text-label-sm text-tertiary">
            <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" />
            Core tools run locally in your browser
          </span>
        </div>
      </div>
    </footer>
  );
}
