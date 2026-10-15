import { describe, expect, it } from 'vitest';
import { hasSessionCookie } from './cookies';
import { describeDevice, describeIp } from './devices';
import { initialsOf } from './initials';
import { safeNextPath } from './next-url';
import { checkPassword, passwordProblem, passwordProblemOf } from './password-policy';
import { isSocialProviderId, providerLabel } from './providers';

describe('safeNextPath (open-redirect guard)', () => {
  it('accepts same-site paths with query and hash', () => {
    expect(safeNextPath('/account')).toBe('/account');
    expect(safeNextPath('/merge-pdf?from=home#top')).toBe('/merge-pdf?from=home#top');
    expect(safeNextPath('/tools/')).toBe('/tools/');
  });

  it('falls back for missing or empty values', () => {
    expect(safeNextPath(undefined)).toBe('/account');
    expect(safeNextPath(null)).toBe('/account');
    expect(safeNextPath('')).toBe('/account');
    expect(safeNextPath('/x'.repeat(300))).toBe('/account');
    expect(safeNextPath('x', '/tools')).toBe('/tools');
  });

  it.each([
    'https://evil.example/account',
    'http://evil.example',
    '//evil.example',
    '///evil.example',
    '/\\evil.example',
    '\\\\evil.example',
    '/\\/evil.example',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'account',
    ' /account',
    '/account\n',
    '/ac count',
    '/a\tb',
    '/%2F%2Fevil.example', // stays a path (encoded slashes are not separators)…
  ])('rejects or neutralises %j', (value) => {
    const result = safeNextPath(value);
    // Whatever comes back must be a single-slash, same-site path.
    expect(result.startsWith('/')).toBe(true);
    expect(result.startsWith('//')).toBe(false);
    expect(result).not.toMatch(/[\\\s]/);
    if (value !== '/%2F%2Fevil.example') expect(result).toBe('/account');
  });

  it('rejects dot-segment tricks that resolve to a protocol-relative URL', () => {
    expect(safeNextPath('/.//evil.example')).toBe('/account');
    expect(safeNextPath('/a/../..//evil.example')).toBe('/account');
  });

  it('never sends people to the API or back to the auth pages (redirect loops)', () => {
    expect(safeNextPath('/api/auth/sign-out')).toBe('/account');
    expect(safeNextPath('/api')).toBe('/account');
    expect(safeNextPath('/sign-in')).toBe('/account');
    expect(safeNextPath('/sign-up?next=/tools')).toBe('/account');
    expect(safeNextPath('/forgot-password')).toBe('/account');
    expect(safeNextPath('/reset-password?token=abc')).toBe('/account');
    expect(safeNextPath('/signal')).toBe('/signal');
  });

  it('also refuses the auth pages of every language, and keeps the fallback it is given', () => {
    expect(safeNextPath('/fr/sign-in')).toBe('/account');
    expect(safeNextPath('/ar/reset-password?token=abc', '/ar/account')).toBe('/ar/account');
    expect(safeNextPath('/de/sign-up?next=/de/tools', '/de/account')).toBe('/de/account');
    expect(safeNextPath('/en/forgot-password#x')).toBe('/account');
    expect(safeNextPath('/it/sign-in/', '/it/account')).toBe('/it/account');
    // Pages of other languages and look-alikes are fine.
    expect(safeNextPath('/fr/merge-pdf?from=home')).toBe('/fr/merge-pdf?from=home');
    expect(safeNextPath('/fr/account', '/fr/account')).toBe('/fr/account');
    expect(safeNextPath('/xx/sign-in')).toBe('/xx/sign-in');
    expect(safeNextPath('/fr/sign-inx')).toBe('/fr/sign-inx');
    expect(safeNextPath('/fr/tools/sign-in')).toBe('/fr/tools/sign-in');
  });
});

describe('checkPassword', () => {
  it('accepts long, uncommon passwords without character-class rules', () => {
    expect(checkPassword('correct horse battery staple')).toBeNull();
    expect(checkPassword('lowercase-only-but-long')).toBeNull();
    expect(checkPassword('Tr0ub4dor&3xyz')).toBeNull();
  });

  it('enforces 10 to 128 characters', () => {
    expect(checkPassword('short9char')).toBeNull(); // exactly 10
    expect(checkPassword('nine-char')).toMatch(/at least 10/);
    expect(checkPassword('x'.repeat(129) + 'y')).toMatch(/at most 128/);
    expect(checkPassword('Aa1!'.repeat(32))).toBeNull(); // 128
  });

  it('rejects well-known passwords however they are capitalised or separated', () => {
    for (const bad of [
      'password123',
      'Password123',
      'PASSWORD-123',
      'qwerty 12345',
      '1234567890',
      'Welcome.123',
    ]) {
      expect(checkPassword(bad), bad).toMatch(/too common/);
    }
  });

  it('rejects passwords made of one or two repeated characters', () => {
    expect(checkPassword('aaaaaaaaaaaa')).toMatch(/repetitive/);
    expect(checkPassword('abababababab')).toMatch(/repetitive/);
  });

  it('rejects the email address or the name used as the password', () => {
    expect(checkPassword('someone@example.com', { email: 'someone@example.com' })).toMatch(/email/);
    expect(checkPassword('janedoe1234', { email: 'janedoe1234@example.com' })).toMatch(/email/);
    expect(checkPassword('Jane Q Public', { name: 'jane q public' })).toMatch(/name/);
    expect(checkPassword('a different long phrase', { email: 'someone@example.com' })).toBeNull();
  });

  it('rejects non-strings', () => {
    expect(checkPassword(undefined)).toMatch(/Enter a password/);
    expect(checkPassword(1234567890123)).toMatch(/Enter a password/);
  });
});

describe('passwordProblem', () => {
  it('names the reason, so the account forms can translate it', () => {
    expect(passwordProblem(undefined)).toBe('required');
    expect(passwordProblem('nine-char')).toBe('tooShort');
    expect(passwordProblem('x'.repeat(129))).toBe('tooLong');
    expect(passwordProblem('Password123')).toBe('common');
    expect(passwordProblem('abababababab')).toBe('repetitive');
    expect(passwordProblem('someone@example.com', { email: 'someone@example.com' })).toBe('personal');
    expect(passwordProblem('correct horse battery staple')).toBeNull();
  });

  it('maps every English server sentence back to its reason', () => {
    for (const password of [undefined, 'nine-char', 'x'.repeat(129), 'Password123', 'abababababab']) {
      const reason = passwordProblem(password);
      expect(passwordProblemOf(checkPassword(password)), String(password)).toBe(reason);
    }
    expect(passwordProblemOf(checkPassword('a@b.example.com', { email: 'a@b.example.com' }))).toBe(
      'personal',
    );
    expect(passwordProblemOf('Something else')).toBeNull();
    expect(passwordProblemOf(undefined)).toBeNull();
  });
});

describe('describeDevice', () => {
  it('names browser and system from common user agents', () => {
    expect(
      describeDevice(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      ),
    ).toBe('Chrome on Windows');
    expect(
      describeDevice(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
      ),
    ).toBe('Edge on Windows');
    expect(
      describeDevice(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('Safari on iOS');
    expect(describeDevice('Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0')).toBe(
      'Firefox on Linux',
    );
    expect(
      describeDevice(
        'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
      ),
    ).toBe('Chrome on Android');
  });

  it('is honest when it cannot tell', () => {
    expect(describeDevice(null)).toBe('Unknown device');
    expect(describeDevice('')).toBe('Unknown device');
    expect(describeDevice('curl/8.0')).toBe('Unknown device');
  });
});

describe('hasSessionCookie', () => {
  it('detects the session cookie with or without the Secure prefix', () => {
    expect(hasSessionCookie('pdfnova.session_token=abc.def')).toBe(true);
    expect(hasSessionCookie('theme=dark; __Secure-pdfnova.session_token=abc')).toBe(true);
  });

  it('ignores other cookies and empty values', () => {
    expect(hasSessionCookie(null)).toBe(false);
    expect(hasSessionCookie('theme=dark')).toBe(false);
    expect(hasSessionCookie('pdfnova.session_token=')).toBe(false);
    expect(hasSessionCookie('other-pdfnova.session_token=abc')).toBe(false);
  });
});

describe('providers', () => {
  it('knows the four social providers and labels credentials', () => {
    for (const id of ['google', 'microsoft', 'apple', 'facebook']) expect(isSocialProviderId(id)).toBe(true);
    expect(isSocialProviderId('github')).toBe(false);
    expect(providerLabel('credential')).toBe('Email and password');
    expect(providerLabel('microsoft')).toBe('Microsoft');
  });
});

describe('initialsOf', () => {
  it('uses the first and last word of the name', () => {
    expect(initialsOf('Jane Q. Public')).toBe('JP');
    expect(initialsOf('jane doe')).toBe('JD');
    expect(initialsOf('Zoë')).toBe('Z');
    expect(initialsOf('  Åsa   Öberg ')).toBe('ÅÖ');
  });

  it('falls back to the email, then a placeholder', () => {
    expect(initialsOf('', 'jane@example.com')).toBe('J');
    expect(initialsOf(null, null)).toBe('?');
    expect(initialsOf('123 456', '99@example.com')).toBe('E');
  });
});

describe('describeIp', () => {
  it('shows IPv4 as is and IPv6 as its /64 block', () => {
    expect(describeIp('203.0.113.9')).toBe('203.0.113.9');
    expect(describeIp('2001:0db8:0001:0002:0000:0000:0000:0000')).toBe('2001:db8:1:2::/64');
  });

  it('hides loopback and missing addresses', () => {
    expect(describeIp(null)).toBeNull();
    expect(describeIp('127.0.0.1')).toBeNull();
    expect(describeIp('0000:0000:0000:0000:0000:0000:0000:0000')).toBeNull();
    expect(describeIp('::1')).toBeNull();
  });
});
