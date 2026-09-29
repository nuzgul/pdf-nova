import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { FOOTER_COLUMNS } from '@/config/navigation';
import { siteConfig } from '@/config/site';

/**
 * Site footer — Stitch homepage footer. Compliance badges and status claims in
 * the Stitch mock (SOC-2, ISO 27001, "All Systems Operational") are replaced
 * with statements that are true for this product today.
 */
export function SiteFooter() {
  return (
    <footer className="bg-surface-container-low w-full py-8 shadow-[0_-1px_6px_rgba(0,0,0,0.02)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
          <div className="col-span-2 flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <Icon name="description" size={24} className="text-primary" />
              <span className="text-title-md text-on-surface tracking-tight">{siteConfig.name}</span>
            </div>
            <p className="text-body-sm text-on-surface-variant max-w-sm">
              Online PDF tools for editing, converting, organizing and understanding documents. Core tools run
              entirely in your browser.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <span className="bg-surface-container-high text-label-sm text-on-surface inline-flex items-center gap-1 rounded-lg px-2 py-1">
                <Icon name="devices" size={14} className="text-tertiary" />
                Browser-based processing
              </span>
              <span className="bg-surface-container-high text-label-sm text-on-surface inline-flex items-center gap-1 rounded-lg px-2 py-1">
                <Icon name="lock" size={14} className="text-primary" />
                No sign-up required
              </span>
            </div>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-1.5">
              <h2 className="text-section-header text-on-surface-variant tracking-wider uppercase">
                {column.title}
              </h2>
              {column.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="text-on-surface-variant flex flex-col items-center justify-between gap-3 pt-4 sm:flex-row">
          <span className="text-body-sm">
            © {new Date().getFullYear()} {siteConfig.legalName}. All rights reserved.
          </span>
          <span className="text-label-sm text-tertiary flex items-center gap-1">
            <span className="bg-tertiary h-2 w-2 rounded-full" aria-hidden="true" />
            Core tools run locally in your browser
          </span>
        </div>
      </div>
    </footer>
  );
}
