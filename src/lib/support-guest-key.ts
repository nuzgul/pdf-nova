/**
 * A guest's private ticket key arrives once in the emailed link (`/support/ticket/<ref>?key=…`). proxy.ts moves
 * it into an HttpOnly cookie for that ticket and redirects to the address without it, so the key does not stay
 * in browser history, access logs or a shared screen. The ticket page and attachment downloads read the cookie
 * (and still accept `?key=` from old links).
 */
export const GUEST_TICKET_PATH = /^\/(?:[a-z]{2}\/)?support\/ticket\/([A-Za-z0-9-]{1,40})$/;
export const GUEST_KEY_MAX_AGE = 60 * 60 * 24 * 365; // the link itself never expires

export const guestKeyCookie = (ref: string) => `pdfnova_ticket_${ref}`;
