'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { ic_delete_sweep, ic_history, ic_memory, ic_restart_alt } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { siteConfig } from '@/config/site';
import { clearSessionFiles, useSessionFiles } from '@/lib/files/session-files';
import { resetPreferences, setPreference, usePreferences } from '@/lib/preferences/preferences';
import { clearRecentTools, useRecentTools } from '@/lib/preferences/recent-tools';
import { cn } from '@/lib/utils/cn';
import { pluralize } from '@/lib/utils/format';

function Switch({
  checked,
  onChange,
  label,
  description,
  status,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
  status: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-low p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <label htmlFor={id} className="text-label-md font-semibold text-on-surface">
            {label}
          </label>
          <p id={`${id}-d`} className="text-body-sm text-on-surface-variant">
            {description}
          </p>
        </div>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-describedby={`${id}-d`}
          onClick={() => onChange(!checked)}
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full transition-colors',
            checked ? 'bg-primary-container' : 'bg-surface-container-highest',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
              checked && 'translate-x-5',
            )}
          />
        </button>
      </div>
      <p className={cn('text-label-sm', checked ? 'text-tertiary' : 'text-on-surface-variant')}>{status}</p>
    </div>
  );
}

/** Settings → Privacy & data. Both switches change real behaviour (see session-files.ts, recent-tools.ts). */
export function PrivacySettings() {
  const prefs = usePreferences();
  const files = useSessionFiles();
  const recent = useRecentTools();
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Switch
          checked={prefs.sessionFiles}
          onChange={(v) => {
            setPreference('sessionFiles', v);
            if (!v) clearSessionFiles();
          }}
          label="Reuse files across tools"
          description="Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded."
          status={
            prefs.sessionFiles
              ? `On • ${pluralize(files.length, 'file')} in this tab`
              : 'Off • files are forgotten when you leave a tool'
          }
        />
        <Switch
          checked={prefs.recentTools}
          onChange={(v) => {
            setPreference('recentTools', v);
            if (!v) clearRecentTools();
          }}
          label="Remember recently used tools"
          description="Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser."
          status={
            prefs.recentTools
              ? `On • ${pluralize(recent.length, 'tool')} remembered`
              : 'Off • nothing is recorded'
          }
        />
      </div>
      <p className="text-section-header tracking-wider text-on-surface-variant uppercase">
        What this site keeps in your browser
      </p>
      <ul className="flex flex-col divide-y divide-surface-container rounded-xl bg-surface-container-lowest">
        <li className="flex items-start gap-3 py-2.5">
          <SvgIcon d={ic_memory} size={20} className="mt-0.5 text-primary" />
          <span className="flex flex-col">
            <span className="text-label-md text-on-surface">Files in this tab — memory only</span>
            <span className="text-body-sm text-on-surface-variant">
              Released when you close or reload the tab.
            </span>
          </span>
        </li>
        <li className="flex items-start gap-3 py-2.5">
          <SvgIcon d={ic_history} size={20} className="mt-0.5 text-primary" />
          <span className="flex flex-col">
            <span className="text-label-md text-on-surface">
              Preferences and recent tool names — local storage
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Never file names or contents. No cookies or trackers are set by the in-browser tools.
            </span>
          </span>
        </li>
      </ul>
    </div>
  );
}

/** Danger zone: wipe everything this site stores locally. */
export function LocalDataReset() {
  const [done, setDone] = useState<string | null>(null);
  const files = useSessionFiles();
  const recent = useRecentTools();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
        <p className="text-label-md font-semibold text-on-surface">Clear files from this tab</p>
        <p className="text-body-sm text-on-surface-variant">
          Releases {pluralize(files.length, 'file')} held in memory. Downloads you saved are not affected.
        </p>
        <button
          type="button"
          disabled={files.length === 0}
          onClick={() => {
            clearSessionFiles();
            setDone('Files cleared from this tab.');
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container-lowest px-3 py-2 text-label-md font-semibold text-error hover:bg-error-container/40 disabled:opacity-50"
        >
          <SvgIcon d={ic_delete_sweep} size={18} /> Clear {pluralize(files.length, 'file')}
        </button>
      </div>
      <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
        <p className="text-label-md font-semibold text-on-surface">Reset local data</p>
        <p className="text-body-sm text-on-surface-variant">
          Forgets {pluralize(recent.length, 'recent tool')} and restores default preferences in this browser.
        </p>
        <button
          type="button"
          onClick={() => {
            clearRecentTools();
            resetPreferences();
            clearSessionFiles();
            setDone('Local data reset.');
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-error px-3 py-2 text-label-md font-semibold text-on-error shadow-sm hover:opacity-90"
        >
          <SvgIcon d={ic_restart_alt} size={18} /> Reset everything
        </button>
      </div>
      <p className="text-label-sm text-tertiary" aria-live="polite">
        {done}
      </p>
    </div>
  );
}

interface Diagnostics {
  workers: boolean;
  offscreen: boolean;
  wasm: boolean;
  crypto: boolean;
  threads: number | null;
  memory: number | null;
}

const noopSubscribe = () => () => {};
let cachedDiagnostics: Diagnostics | null = null;
function detect(): Diagnostics {
  cachedDiagnostics ??= {
    workers: typeof Worker !== 'undefined',
    offscreen: typeof OffscreenCanvas !== 'undefined',
    wasm: typeof WebAssembly === 'object',
    crypto: Boolean(globalThis.crypto?.subtle),
    threads: navigator.hardwareConcurrency || null,
    memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null,
  };
  return cachedDiagnostics;
}

/** Stitch "Node Telemetry" card — real capability detection for this browser. */
export function BrowserDiagnostics() {
  const d = useSyncExternalStore(noopSubscribe, detect, () => null);
  const rows: [string, string][] = d
    ? [
        ['Web Workers', d.workers ? 'Available' : 'Missing'],
        ['OffscreenCanvas', d.offscreen ? 'Available' : 'Fallback'],
        ['WebAssembly', d.wasm ? 'Available' : 'Missing'],
        ['Web Crypto', d.crypto ? 'SHA-256 ready' : 'Missing'],
        ['CPU threads', d.threads ? String(d.threads) : 'Unknown'],
        ['Device memory', d.memory ? `≥ ${d.memory} GB` : 'Not reported'],
        ['Max local file', `${siteConfig.localMaxFileMb} MB`],
      ]
    : [];
  const ok = d ? d.workers && d.wasm && d.crypto : null;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-section-header tracking-wider text-on-surface uppercase">Browser diagnostics</h2>
        <span
          className={cn(
            'text-label-sm font-semibold',
            ok === null ? 'text-on-surface-variant' : ok ? 'text-tertiary' : 'text-error',
          )}
        >
          {ok === null ? 'Checking…' : ok ? 'READY' : 'LIMITED'}
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-[11px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-on-surface-variant">{k}:</dt>
            <dd className="text-right text-on-surface">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
