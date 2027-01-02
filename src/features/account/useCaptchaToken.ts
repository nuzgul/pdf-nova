'use client';

import { useState } from 'react';

/**
 * The bot-check (Turnstile) token for the next auth request, and the `resetKey` that gets a new one. A token is good
 * for ONE request, so call `renew()` after every attempt. The server reads it from the `x-captcha-response` header.
 */
export function useCaptchaToken() {
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  return {
    setToken,
    resetKey,
    /** `fetchOptions` for a Better Auth client call: the token header, when there is a token. */
    fetchOptions: token ? { headers: { 'x-captcha-response': token } } : undefined,
    renew: () => {
      setToken(null);
      setResetKey((key) => key + 1);
    },
  };
}
