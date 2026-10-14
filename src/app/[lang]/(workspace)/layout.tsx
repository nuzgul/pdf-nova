import { AppShell } from '@/components/layout/app/AppShell';

/** Workspace layout: Stitch app shell (sidebar + top bar) for tools, pricing and account pages. */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
