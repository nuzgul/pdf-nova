import { describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ configured: true, db: null as unknown }));
vi.mock('@/services/auth/instance', () => ({
  getPublicAuthInfo: () => ({ configured: state.configured, providers: [], canSendEmail: false }),
  getAppDatabase: async () => state.db,
}));
vi.mock('@/services/capabilities', () => ({ getCapabilities: () => ({}) }));

import { GET } from './route';

const answering = { prepare: () => ({ get: () => undefined }) };
const broken = {
  prepare: () => {
    throw new Error('SQLITE_IOERR');
  },
};

describe('/api/health', () => {
  it('is ok when the database answers, 503 when it does not, ok without accounts', async () => {
    state.db = answering;
    let res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'ok', database: 'ok' });

    state.db = broken;
    res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ status: 'error', database: 'error' });

    state.db = null; // accounts on but the database never opened
    expect((await GET()).status).toBe(503);

    state.configured = false;
    res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'ok', database: 'off' });
  });
});
