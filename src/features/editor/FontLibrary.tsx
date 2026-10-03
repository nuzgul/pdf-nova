'use client';
import { useEffect, useRef, useState } from 'react';
import type { EmbeddedFont } from '@/lib/pdf/editor-model';
import { FONT_LIBRARY, FONT_ALIASES, fontCss, libraryFont, uploadFont } from './font-library';

function Preview({ name, onChoose }: { name: string; onChoose: (name: string) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [family, setFamily] = useState<string>();
  useEffect(() => {
    let active = true;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        void libraryFont(name)
          .then((font) => {
            if (active) setFamily(fontCss(font));
          })
          .catch(() => {});
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [name]);
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onChoose(name)}
      className="block w-full rounded p-2 text-left hover:bg-primary-fixed"
      style={{ fontFamily: family }}
    >
      {name}
      {FONT_ALIASES[name] && (
        <span className="block font-sans text-[10px] text-on-surface-variant">{FONT_ALIASES[name]}</span>
      )}
    </button>
  );
}
export function FontLibrary({
  value,
  label,
  bold,
  italic,
  onChange,
}: {
  value?: EmbeddedFont;
  /** Shown instead of the face's name (the PDF's own font). */
  label?: string;
  bold: boolean;
  italic: boolean;
  onChange: (font: EmbeddedFont) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [licensed, setLicensed] = useState(false);
  async function choose(name: string) {
    setBusy(true);
    setError('');
    try {
      onChange(await libraryFont(name, bold, italic));
      setOpen(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="text-label-md">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-left text-on-surface transition-colors hover:bg-surface-container"
      >
        <span className="truncate">
          Font Library{label ? `: ${label}` : value ? `: ${value.name}` : ''}
        </span>
        <span
          aria-hidden="true"
          className={open ? 'rotate-180 transition-transform' : 'transition-transform'}
        >
          ▾
        </span>
      </button>
      {open && (
        <div className="mt-1 rounded-lg border border-hairline bg-surface-container-lowest p-2">
          <input
            aria-label="Search fonts"
            placeholder="Search fonts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded bg-surface-container-low p-2"
          />
          <div className="my-2 max-h-48 overflow-y-auto" aria-busy={busy}>
            {FONT_LIBRARY.filter((name) =>
              `${name} ${FONT_ALIASES[name] ?? ''}`.toLowerCase().includes(search.toLowerCase()),
            ).map((name) => (
              <Preview
                key={name}
                name={name}
                onChoose={(name) => {
                  if (!busy) void choose(name);
                }}
              />
            ))}
          </div>
          <label className="flex gap-2 text-[11px]">
            <input type="checkbox" checked={licensed} onChange={(e) => setLicensed(e.target.checked)} />I have
            permission to embed my uploaded font in PDFs.
          </label>
          <label className="mt-2 block">
            Upload Font
            <input
              aria-label="Upload Font"
              disabled={!licensed || busy}
              type="file"
              accept=".ttf,.otf"
              className="mt-1 w-full text-[11px]"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBusy(true);
                setError('');
                try {
                  onChange(await uploadFont(file));
                  setOpen(false);
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          <p className="mt-2 text-[11px] text-on-surface-variant">
            Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
          </p>
        </div>
      )}
      {busy && <p role="status">Loading font…</p>}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
    </div>
  );
}
