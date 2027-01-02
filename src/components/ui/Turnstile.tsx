'use client';

import { useEffect, useRef } from 'react';

/**
 * Cloudflare Turnstile widget (docs/SECURITY.md). Renders nothing when `siteKey` is null (bot check off).
 * In "Managed" mode most visitors see only a small box that ticks itself; some get a one-click check.
 *
 * `onToken` receives a one-time token, or null when it expires, fails or is being renewed. A token can be used
 * for ONE request: after each submit, bump `resetKey` to get a fresh one. `onError` fires when the script
 * cannot load (content blocker, network) so the form can explain the alternative.
 */
interface TurnstileApi {
  render(
    el: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme: 'auto';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
    },
  ): string;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error('turnstile'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export function Turnstile({
  siteKey,
  action,
  onToken,
  onError,
  resetKey = 0,
  className,
}: {
  siteKey: string | null;
  action: string;
  onToken: (token: string | null) => void;
  onError?: () => void;
  resetKey?: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onToken, onError });
  useEffect(() => {
    handlers.current = { onToken, onError };
  });

  useEffect(() => {
    if (!siteKey || !box.current) return;
    const el = box.current;
    let id: string | null = null;
    let cancelled = false;
    handlers.current.onToken(null);
    loadScript()
      .then((api) => {
        if (cancelled) return;
        id = api.render(el, {
          sitekey: siteKey,
          action,
          theme: 'auto',
          callback: (token) => handlers.current.onToken(token),
          'expired-callback': () => handlers.current.onToken(null),
          'error-callback': () => {
            handlers.current.onToken(null);
            handlers.current.onError?.();
          },
        });
      })
      .catch(() => {
        if (!cancelled) handlers.current.onError?.();
      });
    return () => {
      cancelled = true;
      if (id && window.turnstile) window.turnstile.remove(id);
    };
  }, [siteKey, action, resetKey]);

  if (!siteKey) return null;
  return <div ref={box} className={className} />;
}
