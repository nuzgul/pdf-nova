import 'server-only';
import type { ToolDefinition } from '@/features/tools/types';
import { EntitlementService } from '@/lib/entitlements/service';
import { getAnonymousSubject } from '@/services/api/subject';
import { CONVERSION_TOOLS } from '@/services/conversion';

/**
 * Developer-facing steps that would make an unavailable tool usable in this
 * deployment. Only shown in development (`next dev`), never to visitors.
 * Mirrors the rules in lib/seo/indexing.ts and services/conversion.
 */
export function setupSteps(tool: ToolDefinition): string[] {
  if (tool.status !== 'needs-backend') return [];
  const steps: string[] = [];
  const conversion = CONVERSION_TOOLS[tool.slug];
  if (conversion) {
    const office =
      conversion.target === 'pdf' &&
      conversion.inputs.some((k) => k === 'word' || k === 'excel' || k === 'powerpoint');
    if (office)
      steps.push(
        'Install LibreOffice (libreoffice.org), then add LIBREOFFICE_PATH=auto to .env.local — or the full path to soffice (Windows: C:\\Program Files\\LibreOffice\\program\\soffice.exe).',
      );
    steps.push(
      `${office ? 'Or run' : 'Run'} Gotenberg with Docker (docker compose -f deploy/compose.gotenberg.yml up -d) and add GOTENBERG_URL=http://127.0.0.1:3001 to .env.local.`,
    );
  } else if (tool.backend === 'ai') {
    steps.push('Add ANTHROPIC_API_KEY=<your key> to .env.local (server-only; never commit it).');
  }
  const feature = conversion?.feature ?? tool.feature;
  if (!EntitlementService.can(getAnonymousSubject(), feature))
    steps.push(
      'This is a Pro feature and nobody can be upgraded yet (billing is not built): add ANONYMOUS_PLAN=pro to .env.local.',
    );
  if (steps.length) steps.push('Restart npm run dev (production builds read these settings at build time).');
  return steps;
}
