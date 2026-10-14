'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormMessage } from './fields';

/**
 * The one-time backup codes, shown once after they are made. Each works a single time to sign in when the
 * authenticator app is not at hand. The page offers to copy them or save them as a text file; nothing is sent
 * anywhere, and the server cannot show them again (only make new ones).
 */
export function BackupCodes({
  codes,
  email,
  onDone,
}: {
  codes: readonly string[];
  email: string;
  onDone: () => void;
}) {
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState('');

  const text = [
    `PDF NOVA backup codes for ${email}`,
    'Each code works once. Keep this file somewhere safe and private.',
    '',
    ...codes,
    '',
  ].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setNote('Copied. Paste them somewhere safe, such as a password manager.');
    } catch {
      setNote('Could not copy automatically. Select the codes and copy them by hand.');
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pdf-nova-backup-codes.txt';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNote('Saved as pdf-nova-backup-codes.txt. Keep it somewhere safe and private.');
  }

  return (
    <div className="flex flex-col gap-4" data-testid="backup-codes">
      <div>
        <h3 className="text-title-md text-on-surface">Save your backup codes</h3>
        <p className="text-body-sm text-on-surface-variant">
          If you lose your phone, each of these codes lets you sign in once. They are shown only now: save
          them before you continue.
        </p>
      </div>
      <ul
        aria-label="Backup codes"
        className="grid grid-cols-2 gap-2 rounded-xl bg-surface-container-low p-3 font-mono text-body-md text-on-surface"
      >
        {codes.map((code) => (
          <li key={code} className="select-all">
            {code}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="tonal" onClick={() => void copy()}>
          Copy codes
        </Button>
        <Button size="sm" variant="tonal" onClick={download}>
          Download as a file
        </Button>
      </div>
      <FormMessage tone="success">{note}</FormMessage>
      <label className="flex items-center gap-2 text-body-md text-on-surface">
        <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />I have
        saved my backup codes
      </label>
      <div>
        <Button disabled={!saved} onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}
