import { describe, expect, it } from 'vitest';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { exportAccountData } from './export';
import { checkSignature, getSignature, putSignature, removeSignature } from './signature';

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

describe('checkSignature', () => {
  it('accepts a small PNG and refuses anything else', () => {
    expect(checkSignature(PNG, 300, 100)).toBe('ok');
    expect(checkSignature(Uint8Array.from([0xff, 0xd8, 0xff, 1, 2, 3, 4, 5, 6]), 3, 3)).toBe('not-png');
    expect(checkSignature(new Uint8Array(200 * 1024 + 1).fill(0x89), 3, 3)).toBe('not-png');
    const big = new Uint8Array(200 * 1024 + 1);
    big.set(PNG);
    expect(checkSignature(big, 3, 3)).toBe('too-large');
    expect(checkSignature(PNG, 0, 100)).toBe('bad-size');
  });
});

describe('signature storage', () => {
  it('saves, replaces, exports and is removed with the account', async () => {
    const status = resolveAuthSettings(
      { NODE_ENV: 'production', AUTH_SECRET: 'signature-test-secret-'.padEnd(48, 'x') },
      { url: 'http://localhost:3000', basePath: '' },
    );
    if (!status.configured) throw new Error('not configured');
    const db = openAuthDatabase(':memory:');
    const auth = await createMigratedAuth(status.settings, db);
    await auth.api.signUpEmail({
      body: { name: 'Ada', email: 'sig@example.test', password: 'a long enough passphrase' },
    });
    const id = (db.prepare('SELECT id FROM user').get() as { id: string }).id;
    expect(getSignature(db, id)).toBeNull();
    putSignature(db, id, { png: PNG, width: 300, height: 100 });
    putSignature(db, id, { png: Uint8Array.from([...PNG, 9]), width: 200, height: 80 });
    expect(getSignature(db, id)).toEqual({ png: Uint8Array.from([...PNG, 9]), width: 200, height: 80 });
    const exported = exportAccountData(db, id) as { invoiceSignature: { png: string; width: number }[] };
    expect(exported.invoiceSignature).toHaveLength(1);
    expect(exported.invoiceSignature[0].png).toBe(Buffer.from([...PNG, 9]).toString('base64'));
    removeSignature(db, id);
    expect(getSignature(db, id)).toBeNull();
    putSignature(db, id, { png: PNG, width: 3, height: 3 });
    db.prepare('DELETE FROM user WHERE id = ?').run(id);
    expect(db.prepare('SELECT COUNT(*) AS n FROM user_signature').get()).toEqual({ n: 0 });
  });
});
