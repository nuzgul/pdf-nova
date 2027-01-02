import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  db: null as unknown,
  session: null as null | { user: { id: string } },
  plan: 'free' as 'free' | 'pro',
}));
vi.mock('@/services/auth/instance', () => ({ getAppDatabase: async () => state.db }));
vi.mock('@/services/auth/session', () => ({ readSession: async () => state.session }));
vi.mock('@/services/auth/sessions', () => ({ assertSameOrigin: () => {} }));
vi.mock('@/services/api/rate-limit', () => ({ assertRateLimit: () => {} }));
vi.mock('@/services/api/subject', () => ({ resolveSubject: async () => ({ planId: state.plan }) }));

import { DELETE, GET, PUT } from './route';

const URL_ = 'http://localhost/api/account/signature';
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
const put = (body: unknown) =>
  PUT(
    new Request(URL_, {
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
    }),
  );
const get = () => GET(new Request(URL_));
const valid = { png: PNG.toString('base64'), width: 300, height: 100 };

beforeEach(() => {
  const db = new DatabaseSync(':memory:');
  db.exec(
    `CREATE TABLE user_signature (user_id TEXT PRIMARY KEY, png BLOB NOT NULL, width INTEGER NOT NULL,
     height INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  );
  state.db = db;
  state.session = { user: { id: 'u1' } };
  state.plan = 'pro';
});

describe('/api/account/signature', () => {
  it('needs a session', async () => {
    state.session = null;
    expect((await get()).status).toBe(401);
    expect((await put(valid)).status).toBe(401);
  });

  it('refuses a Free plan on the server', async () => {
    state.plan = 'free';
    // The site-wide plan error is 402 (UPGRADE_REQUIRED).
    expect((await put(valid)).status).toBe(402);
    expect((await get()).status).toBe(404);
  });

  it('saves for Pro, serves the same bytes, then deletes', async () => {
    expect((await put(valid)).status).toBe(200);
    const res = await get();
    expect(res.headers.get('content-type')).toBe('image/png');
    expect(Buffer.from(await res.arrayBuffer()).equals(PNG)).toBe(true);
    // Reading and deleting stay open after a downgrade.
    state.plan = 'free';
    expect((await get()).status).toBe(200);
    expect((await DELETE(new Request(URL_, { method: 'DELETE' }))).status).toBe(200);
    expect((await get()).status).toBe(404);
  });

  it('refuses anything that is not a small PNG', async () => {
    const svg = Buffer.from('<svg onload=alert(1)></svg>').toString('base64');
    expect((await put({ ...valid, png: svg })).status).toBe(400);
    expect((await put({ ...valid, png: 'not base64 !!' })).status).toBe(400);
    expect((await put({ ...valid, width: 0 })).status).toBe(400);
    const big = Buffer.concat([PNG, Buffer.alloc(200 * 1024)]);
    expect((await put({ ...valid, png: big.toString('base64') })).status).toBe(400);
    expect((await put({ ...valid, png: Buffer.alloc(400 * 1024).toString('base64') })).status).toBe(413);
    expect((await get()).status).toBe(404);
  });
});
