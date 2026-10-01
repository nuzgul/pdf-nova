'use client';
import { useState } from 'react';
import { FontLibrary } from '@/features/editor/FontLibrary';
import { libraryFont } from '@/features/editor/font-library';
import { SignatureDialog } from '@/features/editor/SignatureDialog';
import { prepareImage } from '@/lib/files/images';
import {
  emptyZones,
  type HeaderFooterSettings,
  type HeaderZone,
  type ZoneContent,
} from '@/lib/pdf/header-footer';

export function HeaderFooterControls({
  settings,
  onChange,
  onFocus,
}: {
  settings: HeaderFooterSettings;
  onChange: (settings: HeaderFooterSettings) => void;
  onFocus: (side: 'top' | 'bottom') => void;
}) {
  const [index, setIndex] = useState(0);
  const [first, setFirst] = useState(false);
  const [signature, setSignature] = useState(false);
  const [error, setError] = useState('');
  const key = first && settings.differentFirst ? 'firstZones' : 'zones';
  const zone = settings[key][index];
  const set = (patch: Partial<HeaderZone>) =>
    onChange({
      ...settings,
      [key]: settings[key].map((z, i) =>
        i === index ? { ...z, ...patch, ...(patch.image ? { imageRevision: crypto.randomUUID() } : {}) } : z,
      ),
    });
  const inputClass = 'w-full rounded-lg bg-surface-container-low p-2';
  async function style(bold: boolean, italic: boolean) {
    if (!zone.font) {
      set({ bold, italic });
      return;
    }
    if (!zone.font.library) {
      setError('Upload the matching font style; synthetic styles are not exported.');
      return;
    }
    try {
      set({ bold, italic, font: await libraryFont(zone.font.name, bold, italic) });
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="space-y-3 text-label-md">
      <label className="block">
        Layout preset
        <select
          aria-label="Layout preset"
          defaultValue=""
          className={inputClass}
          onChange={(e) => {
            const zones = emptyZones();
            zones[4] = { ...zones[4], content: 'page' };
            if (e.target.value === 'Corporate') {
              zones[0].content = 'logo';
              zones[1] = { ...zones[1], content: 'text', text: 'CONFIDENTIAL' };
              zones[2].content = 'title';
            }
            if (e.target.value === 'Confidential')
              zones[1] = { ...zones[1], content: 'text', text: 'CONFIDENTIAL', bold: true };
            if (e.target.value === 'Report') {
              zones[0].content = 'title';
              zones[5].content = 'date';
            }
            if (e.target.value === 'Signed Document') {
              zones[3].content = 'signature';
              zones[5].content = 'date';
            }
            onChange({ ...settings, zones });
          }}
        >
          <option value="" disabled>
            Custom layout
          </option>
          {['Simple Page Number', 'Corporate', 'Confidential', 'Report', 'Signed Document'].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        {['Header', 'Footer'].map((name, row) => (
          <button
            key={name}
            type="button"
            aria-pressed={Math.floor(index / 3) === row}
            className={`rounded-lg p-2 ${Math.floor(index / 3) === row ? 'bg-primary text-on-primary' : 'bg-surface-container-low'}`}
            onClick={() => {
              setIndex(row * 3 + (index % 3));
              onFocus(row ? 'bottom' : 'top');
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1">
        {['Left', 'Center', 'Right'].map((name, col) => (
          <button
            key={name}
            type="button"
            aria-pressed={index % 3 === col}
            className={`rounded p-2 ${index % 3 === col ? 'bg-primary-fixed' : 'bg-surface-container-low'}`}
            onClick={() => setIndex(Math.floor(index / 3) * 3 + col)}
          >
            {name}
          </button>
        ))}
      </div>
      <label className="block">
        Zone content
        <select
          aria-label="Zone content"
          className={inputClass}
          value={zone.content}
          onChange={(e) => set({ content: e.target.value as ZoneContent })}
        >
          {(
            [
              'empty',
              'text',
              'page',
              'total',
              'date',
              'time',
              'filename',
              'title',
              'image',
              'logo',
              'signature',
            ] as const
          ).map((type) => (
            <option key={type} value={type}>
              {(
                { page: 'Page Number', total: 'Total Pages', title: 'Document title' } as Record<
                  string,
                  string
                >
              )[type] ?? type[0].toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>
      </label>
      {zone.content === 'text' && (
        <label className="block">
          Zone text
          <textarea
            aria-label="Zone text"
            className={inputClass}
            value={zone.text}
            onChange={(e) => set({ text: e.target.value })}
          />
          <span className="text-[11px]">Tokens: {'{n}, {total}, {date}, {filename}, {title}'}</span>
        </label>
      )}
      {zone.content === 'title' && (
        <label className="block">
          Document title
          <input
            aria-label="Document title"
            className={inputClass}
            value={settings.title}
            onChange={(e) => onChange({ ...settings, title: e.target.value })}
          />
        </label>
      )}
      {['image', 'logo', 'signature'].includes(zone.content) ? (
        <>
          <label className="block">
            Upload image
            <input
              aria-label="Header/footer image"
              type="file"
              accept="image/png,image/jpeg"
              className="w-full text-[11px]"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const image = await prepareImage(file);
                  const bitmap = await createImageBitmap(
                    new Blob([image.bytes as BlobPart], { type: image.type }),
                  );
                  set({
                    image: {
                      bytes: image.bytes,
                      mime: image.type,
                      width: bitmap.width,
                      height: bitmap.height,
                    },
                  });
                  bitmap.close();
                  setError('');
                } catch {
                  setError('This image could not be read. Try a PNG or JPEG.');
                }
              }}
            />
          </label>
          {zone.content === 'signature' && (
            <button
              type="button"
              className="w-full rounded border border-outline-variant p-2"
              onClick={() => setSignature(true)}
            >
              Choose / Create Signature
            </button>
          )}
          {!zone.image && (
            <p className="text-[11px]">Choose an image or signature to include this zone in the output.</p>
          )}
          <label className="block">
            Image width (pt)
            <input
              aria-label="Image width"
              type="number"
              min={12}
              max={300}
              className={inputClass}
              value={zone.width}
              onChange={(e) => set({ width: Math.max(12, Math.min(300, +e.target.value)) })}
            />
          </label>
        </>
      ) : (
        zone.content !== 'empty' && (
          <>
            <FontLibrary
              value={zone.font}
              bold={zone.bold}
              italic={zone.italic}
              onChange={(font) => set({ font, bold: font.bold, italic: font.italic })}
            />
            <label className="block">
              Font size
              <input
                aria-label="Zone font size"
                className={inputClass}
                type="number"
                min={6}
                max={72}
                value={zone.size}
                onChange={(e) => set({ size: Math.max(6, Math.min(72, +e.target.value)) })}
              />
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-pressed={zone.bold}
                onClick={() => void style(!zone.bold, zone.italic)}
              >
                Bold
              </button>
              <button
                type="button"
                aria-pressed={zone.italic}
                onClick={() => void style(zone.bold, !zone.italic)}
              >
                Italic
              </button>
              <label>
                Color
                <input
                  aria-label="Zone color"
                  type="color"
                  value={zone.color}
                  onChange={(e) => set({ color: e.target.value })}
                />
              </label>
            </div>
          </>
        )
      )}
      <label className="block">
        Alignment
        <select
          aria-label="Zone alignment"
          className={inputClass}
          value={zone.align}
          onChange={(e) => set({ align: e.target.value as HeaderZone['align'] })}
        >
          {['left', 'center', 'right'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Opacity
        <input
          aria-label="Zone opacity"
          className="w-full"
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={zone.opacity}
          onChange={(e) => set({ opacity: +e.target.value })}
        />
      </label>
      <label className="block">
        Margin (pt)
        <input
          aria-label="Zone margin"
          type="number"
          min={0}
          max={150}
          className={inputClass}
          value={settings.margin}
          onChange={(e) => onChange({ ...settings, margin: Math.max(0, Math.min(150, +e.target.value)) })}
        />
      </label>
      <label className="block">
        Page range
        <input
          aria-label="Header/footer page range"
          placeholder="All pages, or 1-3, 5"
          className={inputClass}
          value={settings.range}
          onChange={(e) => onChange({ ...settings, range: e.target.value })}
        />
      </label>
      <select
        aria-label="Odd/even pages"
        className={inputClass}
        value={settings.parity}
        onChange={(e) => onChange({ ...settings, parity: e.target.value as HeaderFooterSettings['parity'] })}
      >
        <option value="all">All pages</option>
        <option value="odd">Odd pages</option>
        <option value="even">Even pages</option>
      </select>
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={settings.divider}
          onChange={(e) => onChange({ ...settings, divider: e.target.checked })}
        />
        Divider lines
      </label>
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={settings.differentFirst}
          onChange={(e) => onChange({ ...settings, differentFirst: e.target.checked })}
        />
        Different first page
      </label>
      {settings.differentFirst && (
        <label className="flex gap-2">
          <input type="checkbox" checked={first} onChange={(e) => setFirst(e.target.checked)} />
          Edit first-page zones
        </label>
      )}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      <SignatureDialog
        open={signature}
        onClose={() => setSignature(false)}
        onPick={(image) => {
          set({ image });
          setSignature(false);
        }}
      />
    </div>
  );
}
