# Plan: $100 a month from pdf-nova.com (written 2026-12-12)

Owner request: "produce plan that will get me revenue of 100 $ every month from website".
Steps marked **OWNER** need his accounts. Progress is logged in the section below.

## Progress (newest first)

**2026-12-12 — owner: "execute ur plan, do whatever think its best choice, u have full control".** Decisions taken:
Pro $5.99/month, Pro yearly $39, 7-day pass $3.99, Lifetime $59 (Enterprise unchanged); Free = 3 Edit PDF downloads
of new edits a day (Edit mode only; Sign/Annotate unlimited; a second download of the same edit is free; the edit
stays saved when refused). Built: catalogue + Stripe setup, pass entitlement (stacks, ends within the hour), upgrade
dialog in the editor with "N of 3 left today", pricing boxes (pass, yearly), 6-language texts, Terms (yearly + pass)
and Privacy (download counter) updated. Refusals are counted as `limit_hit` "upgrade" for edit-pdf in Admin →
Analytics (funnel step 4). LinkedIn posting paused in MARKETING AGENT (step 8; YouTube kept: owner's video rule and
its first visit with a run on 7 Dec). Step 7 (new pages) NOT done on purpose: 261 pages already wait in "Discovered –
not indexed"; more pages now would split the crawl. Revisit when guides start getting indexed. Steps 6 and 9 stay
owner/time items.

## 1. Where we are (measured, not estimated)

| Number              | Value                                                                                                            | Source                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Revenue so far      | **$0** (1 live checkout started, 0 paid)                                                                         | Stripe / `docs/DECISION_2026-11-25.md` |
| Google clicks       | about 7 since 1 Nov (≈ 0.2 a day)                                                                                | Search Console, 2026-12-11             |
| Pages indexed       | 202; guides indexed: 0                                                                                           | Search Console, 2026-12-11             |
| Completed tool runs | 24 in 7 days (≈ 100 a month)                                                                                     | decision run 2026-11-25                |
| Social channels     | ≈ 5–8 visits a week (Facebook only); YouTube/LinkedIn/Product Hunt ≈ 0                                           | `MARKETING AGENT/docs/GROWTH.md`       |
| AdSense             | rejected 4 times ("Examen requis")                                                                               | `docs/adsense/CONTENT_PLAN.md`         |
| Prices              | Pro $2.99/month · Lifetime $199 · Enterprise $19.99/month                                                        | `src/services/billing/catalog.ts`      |
| What Free gets      | everything people come for: **Edit PDF text**, merge, compress, OCR, sign, forms, Scan to PDF… no limits, no ads | `src/lib/entitlements/plans.ts`        |

**The two real problems:**

1. **Almost no visitors.** $100 needs roughly **2,000–4,000 people using a tool each month**. Today it is ~50–100.
2. **No reason to pay.** The tool people use (Edit PDF) is free and unlimited, and Pro costs $2.99, so even a
   paying user brings very little. The things behind the paywall (AI chat, PDF→Word, certified signing) are not
   what visitors come for.

## 2. The maths of $100

Stripe keeps about 3 % + $0.30 per payment.

| Offer                             | Net per sale | Sales needed for $100 |
| --------------------------------- | ------------ | --------------------- |
| Pro at $2.99/month (today)        | ≈ $2.60      | **39 subscribers**    |
| Pro at $5.99/month                | ≈ $5.50      | 18 subscribers        |
| 7-day pass at $3.99 (new)         | ≈ $3.55      | 28 passes a month     |
| Annual at $39 (new)               | ≈ $37.50     | 3 a month             |
| Lifetime at $49 (instead of $199) | ≈ $47.30     | 2 a month             |

A realistic target mix: **10 monthly subscribers at $5.99 + 12 passes + 1 annual or lifetime ≈ $100–110 net**.

PDF tool sites usually turn 0.5–2 % of their active users into buyers each month. So 25 sales a month needs
about 1,500–4,000 active users a month: **15–40× today's usage.** Pricing alone cannot reach $100 with today's
traffic; it makes every future visitor worth 3–5× more. Traffic is the long part.

## 3. The plan (in order)

### Phase A — Make visitors able and willing to pay (week 1–2, code work, no extra traffic needed)

1. **OWNER: new prices.** Recommended: Pro $5.99/month, Pro annual $39/year, new **7-day pass $3.99** (one
   payment, no renewal — most people need a PDF tool for one task, not a subscription), Lifetime cut from $199 to
   $49–69. Competitors charge $7–12/month, so $5.99 is still the cheap option.
2. **A fair Free limit on the main tool.** Example: Edit PDF Free = 3 exports a day (or files up to 20 pages);
   unlimited with Pro or a pass. Everything stays honest: the limit is shown before the user starts, not after they
   worked. **OWNER: choose the limit** (or "no limit": then Phase A gives little and only traffic helps).
3. **Ask at the right moment.** On the download step of Edit PDF and after the free limit: a short "Go Pro / 7-day
   pass" panel with the real benefits. Also on Resume AI review / ATS check and Invoice stamp, which are already Pro
   and are things people pay for.
4. **Count the funnel** in Admin: paywall shown → checkout started → paid, per tool, so we know which step leaks.

Expected: first sales from the existing ~100 users a month; tells us the real conversion rate within 4 weeks.

### Phase B — Get search traffic (month 1–6, the part that decides the result)

Google is the only source that brings people who use the tools (5 Google visits → 16 runs; 30 social posts → ~5
visits and no runs). So effort moves from social posting to search:

5. **Get the 32+ guides indexed**: the guide-link fix is live (2026-12-11); recheck Search Console from ~25 Dec
   (weekly task `pdfnova-weekly-seo-check` already logs it).
6. **Backlinks (OWNER, ~2 h/week)**: free listings that link to `/edit-pdf` and guides — AlternativeTo, SaaSHub,
   Launching Next, G2/Capterra free profiles, "free PDF editor" list articles (email the author). Texts are ready in
   `MARKETING AGENT/directories/free-listings.md`. Today the site has 88 links, 86 from one site — this is the
   biggest SEO gap.
7. **Pages for buyer searches** (Claude writes, owner approves the topic list): long-tail searches where people want
   to _do_ something now, e.g. "edit text in PDF without changing font", "replace text in scanned PDF", "edit PDF
   bank statement / form / certificate text". One page = one task = a direct "Open the editor" button.
   (**OWNER:** your rule says marketing is about editing only. Resume ATS check and invoice generator also have
   strong buyer searches — say if they may get pages too.)
8. **Cut what does not work**: stop daily YouTube/LinkedIn posting (0 visits in 4 weeks), keep Facebook editing
   guides weekly. Time saved goes to steps 6–7.

Targets (Google clicks a day, Search Console): month 1 → 5, month 3 → 30, month 6 → 100+.

### Phase C — Extra income once traffic exists (month 3+)

9. **AdSense**: reapply only when ≥ 20 English guides are indexed and Google traffic is ≥ 30 clicks a day. Ads stay
   Free-only and below the workspace (already built). Expect a few dollars per 1,000 page views — a top-up, not the
   main income.
10. **Payment page check**: lifetime/annual shown first on the pricing page once they exist (higher amount per sale).

## 4. Timeline and the honest answer

| When      | Expected                                                        |
| --------- | --------------------------------------------------------------- |
| Week 2    | new prices, pass, Free limit and paywall live                   |
| Month 1   | first paid sales from current users; real conversion rate known |
| Month 3   | $20–50/month if Google clicks reach ~30/day                     |
| Month 4–9 | **$100/month** if Google clicks reach ~100/day                  |

$100 a month is reachable, but **not next month**: it depends on search traffic growing ~20×, which takes months
for a new domain. Phase A is fast and in our hands; Phase B decides the date.

## 5. How we measure (weekly, already automated except revenue)

- Revenue, checkouts, refunds: Admin → Subscriptions & billing (30 days, net).
- Tool runs and checkout starts: `scripts/decision-metrics.mjs` (decision run).
- Google clicks / indexed guides: `docs/seo/MONITOR.md` (Mondays).
- Rule: if Phase A shows **0 sales after 6 weeks with 300+ users**, the offer is wrong (price or limit) — change it
  before buying more traffic with time.

## 6. Decisions needed from the owner

1. New prices (Pro $5.99, annual $39, 7-day pass $3.99, Lifetime $49–69) — yes / other numbers.
2. Free limit on Edit PDF (e.g. 3 exports a day) — yes / other limit / none.
3. May guides target resume and invoice searches too, or editing only?
4. ~2 hours a week for backlink listings (step 6), which only the owner can submit.
