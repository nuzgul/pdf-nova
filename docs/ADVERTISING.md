# Website advertising — Google AdSense

Built 2026-10-17, **inactive** until the owner's AdSense account is approved and `ADSENSE_PUBLISHER_ID` is set.
Admin: **/admin/advertising** (permission `ads.read`; changes need `ads.write` = Super Admin, Admin).

## Rules (owner decisions)

- Network: Google AdSense. Ads are shown **only to Free-plan visitors** (no account, or signed in on Free).
  Pro, Lifetime and Enterprise see none: "no ads" is the paid feature `ads.none` (plans.ts), decided by the server on
  every request (`GET /api/ads/config`, `Cache-Control: private, no-store`). Static pages contain no ad markup; the
  client component asks the server at runtime, so paid visitors' pages render exactly as before.
- Ads sit **below the tool workspace** (never inside it or over tool controls), on /tools after the first
  category, mid-homepage (after the catalog) and in blog articles (placement `article`, for the blog pages).
- Nothing is estimated: the admin shows our own counted requests / filled / unfilled per day and placement, and says
  revenue is in the AdSense account (Management API not connected).
- Consent: Google's own certified CMP (AdSense → Privacy & messaging). We build no banner of our own.

## How it works

| Piece                                           | What                                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `src/config/ads.ts`                             | placements, publisher-id format (`ca-pub-` + 16 digits), CSP host list                                       |
| `next.config.ts`                                | adds the AdSense/Funding Choices hosts to the CSP **only when the id is set at build time**                  |
| `src/services/admin/settings.ts` key `ads`      | global switch + per placement `{ enabled, slot }` (slot = AdSense ad unit id, digits); validated             |
| `GET /api/ads/config`                           | `{ client, placements }` for Free visitors when id + switch + ≥1 placement, else `{ client: null }`          |
| `src/features/ads/AdSlot.tsx`                   | `<AdSlot placement="…" />`: fetch config → reserve box → load `adsbygoogle.js` near the viewport → push      |
| `POST /api/ads/event`                           | `{ placement, status: requested\|filled\|unfilled }`, same-origin, 60/min per IP, only for active placements |
| table `ad_daily(day, placement, status, count)` | aggregated counters, no ids / IP / account / page (`ensureAdsSchema`, created at start-up)                   |
| `/ads.txt`                                      | `google.com, pub-…, DIRECT, f08c47fec0942fa0` when the id is set, else 404                                   |

**Layout stability (CLS):** a slot renders an empty zero-height anchor; once the server says "ad", the fixed box
(label + 250 px on phones / 280 px from 640 px wide) is inserted **only if the anchor is still below the
viewport**, so nothing the visitor sees moves. Otherwise that page view has no ad in that slot (e.g. a short tool
workspace on a tall screen). The ad script is loaded once, async, when a box comes within 300 px of the viewport;
no ad code runs for Pro visitors or when ads are off.

**CSP caveat:** Google documents only a nonce-based strict CSP for AdSense
(support.google.com/adsense/answer/16283098) and says its hosts change. Our static pages can't carry nonces, so
`ADSENSE_CSP` lists the hosts the ad code, traffic-quality checks and the consent message use. After going live,
open a tool page as a Free visitor, check the browser console for CSP violations and add any new host there
(country hosts such as `adservice.google.fr` are a known candidate), then rebuild.

## Owner steps

1. **Apply**: https://www.google.com/adsense → sign up with the owner's Google account, site `pdf-nova.com`,
   payment country and address. Approval can take days to weeks; the site needs its real content public.
2. **Publisher id**: AdSense → Account → Account information → Publisher ID (`pub-…`). The env value is
   `ca-pub-` + those 16 digits.
3. **Server .env** (the app's `.env` next to compose.shared.yml on the VPS): `ADSENSE_PUBLISHER_ID=ca-pub-XXXXXXXXXXXXXXXX`, then
   rebuild (`docker compose -f compose.shared.yml up -d --build`; the value is part of BUILD_SETTINGS, so the CSP is
   rebuilt). Check https://pdf-nova.com/ads.txt shows the line.
4. **Site verification**: AdSense → Sites → Add site → pdf-nova.com → choose the **ads.txt** method (already served)
   → Verify → Request review.
5. **Consent message** (required for EEA/UK/Switzerland visitors): AdSense → Privacy & messaging → **European
   regulations** → Create message → site pdf-nova.com, languages en/fr/es/de/it/ar, link to
   https://pdf-nova.com/privacy, choose "Consent" / "Manage options" (and "Do not consent" button) → Publish.
   Optional: **US state regulations** message the same way. Google serves it through the same ad script
   (Funding Choices); the CSP already allows `fundingchoicesmessages.google.com`.
6. **Privacy text**: approve the draft below; then it is added to the privacy page in the six languages.
   **Before switching ads on**, because the current page says the site uses no advertising cookies.
7. **Ad units**: AdSense → Ads → By ad unit → **Display ads** → one responsive unit per placement (names like
   `pdfnova-tool-below`) → copy the number after `data-ad-slot="…"`.
8. **Admin → Advertising**: paste each ad unit id, set it On, Save; then **Switch ads on**. Check as a signed-out
   visitor (a Pro account must see none) and watch the launch checklist.

Android: the app's AdMob ad units are app-only; AdMob does not serve the website, and these settings don't touch
the app.

## Privacy-page wording — APPROVED by the owner and published 2026-10-17 (section "Advertising (website)")

Replace the first paragraph of "Website cookies and browser storage" and add a section; translate after approval.

> **Advertising.** Visitors on the free plan see ads from Google AdSense below tools and between page sections.
> Paid plans (Pro, Lifetime, Enterprise) see no ads. To show and measure ads, Google and its partners may use cookies
> or similar technologies and receive your IP address and browser information, and — with your consent where the
> law requires it (EEA, UK, Switzerland) — use them to personalise ads. You can give, refuse or change consent at any
> time in the consent message ("Privacy and cookie settings" link). Learn how Google uses this information:
> https://policies.google.com/technologies/partner-sites. You can turn off personalised ads at
> https://adssettings.google.com.
>
> **Our own ad statistics.** For each ad slot we count, per day, how many ads were requested and whether one was
> shown. These counters contain no identifier, IP address, account or page address.

Also: remove "no consent banner is needed" from the cookies section, and add a "Privacy and cookie settings" link
(Google's `googlefc.showRevocationMessage()`) to the footer once the consent message is live.

## Owner's Google account (checked 2026-10-17 in Chrome)

- hanoonlabs@gmail.com has an **AdMob** account (not yet approved, no app added) and the linked AdSense publisher
  account **pub-5253905403745879** (status Open, balance €0). Its only active product is **AdMob**: there is no
  "Sites" / "Ads" section, so it cannot serve website ads yet.
- To use it for pdf-nova.com: signed in as hanoonlabs@gmail.com, sign up for AdSense for websites at
  https://adsense.google.com/start with the same account (this adds AdSense for content to the same publisher id),
  add the site pdf-nova.com, and request review. Then set `ADSENSE_PUBLISHER_ID=ca-pub-5253905403745879` in the server
  .env and rebuild: the site then serves /ads.txt and the `google-adsense-account` meta tag, which AdSense accepts for
  site verification. No ad shows until placements and ad unit ids are set in Admin → Advertising.

- 2026-10-17 (owner: "do it urself"): AdSense for websites added to pub-5253905403745879 (marketing emails declined),
  site pdf-nova.com added and **verified** with the meta tag; privacy page updated (owner-approved) before requesting
  the review.
