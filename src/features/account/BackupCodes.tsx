'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { fmt } from '@/i18n/format';
import { FormMessage } from './fields';
import { useAccountForms } from './useAccountForms';

/** Name of the downloaded file. Not translated: it is a file name people search for later. */
const FILE_NAME = 'pdf-nova-backup-codes.txt';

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
  const { t } = useAccountForms();
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState('');

  const text = [fmt(t.backupCodes.fileTitle, { email }), t.backupCodes.fileNote, '', ...codes, ''].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setNote(t.backupCodes.copied);
    } catch {
      setNote(t.backupCodes.copyFailed);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = FILE_NAME;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNote(fmt(t.backupCodes.downloaded, { file: FILE_NAME }));
  }

  return (
    <div className="flex flex-col gap-4" data-testid="backup-codes">
      <div>
        <h3 className="text-title-md text-on-surface">{t.backupCodes.title}</h3>
        <p className="text-body-sm text-on-surface-variant">{t.backupCodes.intro}</p>
      </div>
      <ul
        dir="ltr"
        aria-label={t.backupCodes.listLabel}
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
          {t.backupCodes.copy}
        </Button>
        <Button size="sm" variant="tonal" onClick={download}>
          {t.backupCodes.download}
        </Button>
      </div>
      <FormMessage tone="success">{note}</FormMessage>
      <label className="flex items-center gap-2 text-body-md text-on-surface">
        <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />
        {t.backupCodes.saved}
      </label>
      <div>
        <Button disabled={!saved} onClick={onDone}>
          {t.backupCodes.done}
        </Button>
      </div>
    </div>
  );
}
