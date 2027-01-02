# PDF NOVA: the road to $200 a month (strategy report, 2026-12-13)

Owner request: an independent diagnosis and a zero-budget plan to reach a first, sustainable $200 a month.
Nothing on the live site, in Stripe or in the marketing system was changed for this report.
It builds on `docs/REVENUE_PLAN.md` (the $100 plan, phase A live since 2026-12-13) and replaces its forecast.

**Progress 2026-12-13 (owner: "apply your recommendations, full control"), live as `ea926af`:** actions 5, 6 and 7 are
done, action 2 in part (sidebar links to `/edit-pdf`, indexing requested at Google, all URLs sent to Bing; `/pdf-editor` not
merged because Search Console shows no duplicate conflict). Open: owner actions 1, 3, 4; actions 8 to 10 later. Details:
`docs/HANDOFF.md`.

**How to read the labels:** MEASURED = read today from the live database, Stripe, Search Console or the code.
ASSUMPTION = my estimate, to be replaced by real numbers. Numbers can be read again with
`scripts/business-metrics.mjs` (read-only, same usage as `scripts/decision-metrics.mjs`).

## 1. Executive diagnosis

**PDF NOVA earns nothing because almost nobody arrives. It is a traffic problem, about 100 to 1,000 times too
small, and not yet a price, paywall or checkout problem.**

MEASURED, last 30 days (to 13 Dec 2026):

| Fact                                                           | Value                                         |
| -------------------------------------------------------------- | --------------------------------------------- |
| Completed tool runs                                            | 92, from 18 visitor-days (65 runs = Edit PDF) |
| Completed tool runs, last 7 days                               | **1**                                         |
| Visitor-days recorded                                          | 1,428, of which 1,098 are scrapers (CN/SG/HK) |
| Other visitors                                                 | 275 addresses; only 8 came back another day   |
| Visits sent by Google / Bing / YouTube / Facebook (page views) | 4 / 3 / 1 / 27                                |
| Google Search, 1 Nov to 11 Dec (6 weeks)                       | **8 clicks, 43 impressions**                  |
| Search queries that showed the site                            | brand-like only; no "edit pdf" query at all   |
| Pages in Google's index                                        | 202 of 638 known (0 of 252 guides)            |
| People who hit the new Free limit (paywall)                    | 0 (it is one day old)                         |
| Checkouts ever started by a stranger                           | **0** (all 4 before today were the owner's)   |
| Accounts                                                       | 8; the 4 "Pro" ones were granted by hand      |
| Revenue                                                        | $0                                            |

So "zero Pro purchases" tells us nothing about the offer: no stranger has ever seen a paywall or a Stripe page.
With roughly 15 to 20 real tool users a month, even a perfect offer would sell nothing.

Secondary problems, in order (they only matter once visitors exist): a thin Pro offer, a long sign-up detour
before payment, no proof of trust on the pricing page, and no way to see where buyers come from.

## 2. Product assessment

**Strong**

- Edit PDF really changes existing text and keeps the font, including on scans. Few free competitors do this well,
  and 70 % of all runs are Edit PDF: visitors come for exactly this.
- Files stay on the device; 41 tools work with no account; pages load fast (0.3 s server answer).
- Billing code is careful (signature check, retries, daily reconcile).

**Weak**

- Nobody can see the difference before trying it, and the name is shared with novaPDF and several "PDF Nova"
  apps, so even a search for "pdf nova" does not show the site first.
- 606 URLs (101 pages x 6 languages) on a new domain that no other site links to. Google answers by indexing
  less each week (319 pages on 11 Nov, 202 now).

**Commercially ineffective**

- Months of engineering went into polish and new engines (motion pass, premium UI passes, scanner, 48 templates)
  while the number of users stayed near zero. This is the main waste to stop.
- 366 social posts produced about 27 Facebook visits a month and no tool run.

## 3. Traffic diagnosis

1. **No authority.** 88 links point to the site, 86 from the owner's own hanoon-labs.com. Independent sites
   linking in: 0. In the most contested search category on the web (iLovePDF: about 217 million visits a
   month, third-party estimate) a new domain without links does not rank.
2. **The money page is not in Google.** English `/edit-pdf` was still not indexed on 11 Dec. `/pdf-editor`
   targets the same search and competes with it (ASSUMPTION: this split is part of the reason).
3. **Too many pages for a small crawl allowance.** Googlebot fetches 3 to 4 pages a day; 393 pages wait.
4. **Channels that were tried do not reach people who need a PDF edited now.** Social video viewers are not in
   the middle of a document task. Search visitors are: 5 Google visits gave 16 runs in one November week.
5. **Never tried:** independent backlinks, real answers to real questions in communities, store listings.

## 4. Conversion diagnosis

Not measurable yet (no buyers reached the funnel), but these are real, from code and the live pages:

1. **Lost intent before payment (MEASURED in code).** A signed-out visitor who clicks Buy goes to sign-up, then
   the inbox, then sign-in, then lands on the account page and must find the plan again: about 6 screens. The
   e-mail verification link forgets where the buyer was going (`features/account/SignUpForm.tsx:47`), the
   `#pass` anchor is dropped, and Facebook sign-ups are refused at checkout until they verify by e-mail.
2. **The paywall rarely appears.** Most people edit one PDF, once. Three free downloads a day means the typical
   visitor never meets an offer.
3. **The upgrade dialog has no Buy button.** It opens the pricing page in a new tab, where the visitor starts over.
4. **No trust proof on the pricing page:** no refund promise, no company block, no reviews.
5. **Prices are shown in US dollars to everyone**, including French visitors.

## 5. Pricing assessment

Prices are fine. Compared with official pricing pages read on 13 Dec 2026:

| Site      | Paid plan                        | Free limit                                  |
| --------- | -------------------------------- | ------------------------------------------- |
| iLovePDF  | $7/month or $48/year             | 1 file per task for Edit, limited batches   |
| Sejda     | $5 week pass, $63/year           | hourly task and page limits                 |
| PDF Candy | $6/month, $99 lifetime           | hourly and page limits                      |
| Xodo      | $7.99/month                      | 1 action a day                              |
| PDFgear   | no paid plan found               | free, no stated limit                       |
| PDF24     | no paid plan found               | free                                        |
| PDF NOVA  | $5.99, $39/year, $3.99 pass, $59 | everything free; Edit PDF 3 downloads a day |

(Smallpdf and Adobe could not be read reliably; third-party figures put them higher.)

- **Price level:** at or below the market. Lowering it would not create buyers; do not touch it.
- **Free plan:** among the most generous. That is right for now: with no traffic, generosity costs nothing and a
  hard wall would remove the only reason to link to the site. Tighten later, with data (experiment C).
- **7-day pass:** the right product for one-off users. Sejda has sold a week pass for years.
- **Pro is thin.** Its real content is "more than 3 edits a day" plus AI chat. "No ads" is not a benefit (the
  site shows no ads). Several Pro features in the plan list are not built (batch, cloud storage, certified
  signing). AI runs on a free Groq key limited for the whole site, so Pro buyers may be told "try again later".
- **Lifetime risk.** It promises 2 million AI tokens a month, forever, for $59. Today's free AI key cannot serve
  more than a handful of such users, and on a paid key a heavy user could cost about $1 to $2 a month
  (ASSUMPTION): the $59 is used up in 3 to 5 years. Recommended for new buyers only: a smaller AI allowance
  on Lifetime. Owner decision; not changed.
- **Enterprise** ($19.99) has no team features and equals Pro with more AI tokens. Selling it is a trust risk;
  recommended: hide it. Owner decision; not changed.
- **VAT:** Stripe Tax is not active and prices are tax-exclusive, so no tax is collected. The owner should
  confirm his VAT position with his accountant before the first sales.

## 6. Checkout audit: PARTIALLY VERIFIED (no defect found)

**Verified live today**

- Stripe is in live mode; charges and payouts are enabled; nothing is requested by Stripe.
- The 5 price ids on the server are active live prices with the right amounts ($5.99, $39, $3.99, $59, $19.99).
- The webhook endpoint is enabled for the 17 events the code handles, and its secret is set.
- All four Buy buttons (monthly, yearly, 7-day pass, Lifetime) open a real Stripe page with the right amount and
  the consent box. Tested in the owner's signed-in browser, stopped there, nothing paid.
  **These four tests of 13 Dec, about 14:40 to 14:50 UTC, appear in Stripe as checkout starts: do not count them.**

**Verified by reading code:** access is granted from Stripe's own data, each event is handled once, the success
page and a daily job repair a missed event, and Pro unlocks without signing in again.

**Not verified (needs one real payment, which only the owner may make)**

- No payment has ever completed in live mode, and no live webhook event has ever been processed. The live webhook
  secret is therefore untested.
- Test: the owner buys the 7-day pass ($3.99) with his own card, checks that Pro shows on the account page
  within 30 seconds and that a receipt arrives, then refunds it in Admin and checks the plan returns to Free.
  Cost: the Stripe fee, about $0.50.

**Does a technical defect explain zero sales? No.** Stripe has exactly one customer, the owner.

## 7. Best customer segments

There is no usage data to choose from, so these are reasoned choices (ASSUMPTION), to be tested:

1. **People who must correct a document they did not create and cannot recreate**: office and admin staff,
   freelancers, small businesses fixing a date, name, price or typo in a contract, quote, invoice, CV or form,
   often a scan. The pain is immediate, the job is one-off, the alternative is Adobe at about $15 to $20 a
   month. This is the 7-day pass buyer.
2. **French- and Arabic-speaking users of the same kind.** The editor handles Arabic text, the site exists in
   both languages, and search competition is weaker than in English. Lowest-cost place to win first rankings.

Not first targets: students (low willingness to pay), legal and accounting firms (they need guarantees and buy
Adobe), "everyone who merges PDFs" (served free everywhere).

## 8. Tools that should carry the money

| Rank | Tool                                  | Role                     | Why                                              |
| ---- | ------------------------------------- | ------------------------ | ------------------------------------------------ |
| 1    | Edit PDF text                         | traffic and paywall      | 70 % of runs; the one clear advantage            |
| 2    | Scanned-document text editing         | premium feature          | rare elsewhere; strongest reason to pay          |
| 3    | Resume builder (ATS score, AI review) | premium, some repeat use | job seekers pay for short periods: fits the pass |
| 4    | Invoice generator (stamp, signature)  | retention                | the only tool with a monthly reason to return    |
| 5    | PDF to Word / OCR                     | traffic only             | wanted by many, but free everywhere              |

Traffic-only tools: merge, split, compress, image to PDF. Low value today: the five AI tools (a commodity, the
only real per-use cost, and limited by the free key). Do not add tools.

## 9. Revenue mathematics

Fees (ASSUMPTION, Stripe France list prices plus currency conversion): about 5 % + $0.28 per payment.

| Product     | Price | Net after Stripe |
| ----------- | ----- | ---------------- |
| 7-day pass  | $3.99 | about $3.51      |
| Pro monthly | $5.99 | about $5.41      |
| Pro yearly  | $39   | about $36.80     |
| Lifetime    | $59   | about $55.80     |

**Three different targets**

| Target                            | What it takes                                                                                 |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| $200 gross in a month             | 34 monthly subscribers, or 51 passes, or 6 yearly, or 4 Lifetime, or a mix                    |
| $200 recurring (MRR)              | 34 monthly subscribers, or 62 yearly ($3.25 a month each). Passes and Lifetime do not count   |
| $200 profit in the owner's pocket | about $230 gross after Stripe and refunds; about $300 if social charges of roughly 24 % apply |

Attributable costs today are near zero (shared server already paid, free AI key, domain about $1 a month).

**Retention decides how many new subscribers are needed** to keep 34 monthly subscribers:

| Monthly churn (ASSUMPTION) | New subscribers needed each month |
| -------------------------- | --------------------------------- |
| 10 %                       | 3 to 4                            |
| 20 %                       | 7                                 |
| 30 %                       | 10                                |
| 40 %                       | 14                                |

PDF subscribers often cancel once the job is done, so plan with 20 to 35 %.

**Three scenarios for $200 gross a month** (all rates are ASSUMPTIONS; PDF NOVA has no conversion data yet)

|                                        | Conservative | Base   | Optimistic |
| -------------------------------------- | ------------ | ------ | ---------- |
| Visits a month                         | 22,700       | 4,900  | 1,330      |
| People who finish a tool run           | 5,670        | 1,715  | 600        |
| Paywall or pricing views               | 450          | 170    | 90         |
| Checkout starts                        | 43           | 27     | 18         |
| Purchases a month                      | 17           | 12     | 9          |
| Visitor-to-paid                        | 0.07 %       | 0.24 % | 0.68 %     |
| Tool-user-to-paid                      | 0.3 %        | 0.7 %  | 1.5 %      |
| Monthly churn                          | 30 %         | 25 %   | 20 %       |
| Value of one buyer (incl. renewals)    | $12          | $17    | $23        |
| Net after Stripe and refunds           | $175         | $175   | $175       |
| Net after 24 % social charges, if owed | $133         | $133   | $133       |

Today: about 18 tool-user-days a month. The base case needs about **100 times** more; the conservative case
about 300 times.

**Reverse funnel** (hypothetical rates, 12 purchases a month needed):

| Visitor-to-paid | Visits needed a month | Per day | Realistic?                                  |
| --------------- | --------------------- | ------- | ------------------------------------------- |
| 0.1 %           | 12,000                | 400     | yes, for general search traffic             |
| 0.3 %           | 4,000                 | 133     | yes, with a paywall most users meet         |
| 0.5 %           | 2,400                 | 80      | possible for editing-only traffic           |
| 1 %             | 1,200                 | 40      | only for narrow "edit a scanned PDF" intent |
| 2 %             | 600                   | 20      | not a planning number                       |

No published benchmark exists for anonymous PDF-tool traffic; general freemium figures (2 to 5 % of signed-up
users) do not apply to visitors who never sign up.

## 10. Top three free channels

| Rank | Channel                                              | Why                                                                                                                                                                                |
| ---- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Google and Bing search for editing tasks, with links | the only source that produced tool runs; compounds; needs independent backlinks first                                                                                              |
| 2    | Real answers in communities, written by the owner    | people asking "how do I change text in a scanned PDF" need the tool now; answers also rank in Google and feed AI assistants; each links straight to `/edit-pdf`                    |
| 3    | Stores with their own search                         | Edge Add-ons and Microsoft Store are free; Chrome Web Store costs $5 once. A small "Open in PDF NOVA editor" add-on is found by people already looking, and each listing is a link |

Fourth, later: YouTube search tutorials (long "how to" videos, not Shorts). Not worth more time now: Instagram,
TikTok, LinkedIn, Facebook, Product Hunt.

**Challenge to an owner rule.** "I don't want to post anything myself" removes channels 1 (listings need his
accounts) and 2. With no money, the only budget is his time: about 2 hours a week. Automation into empty
accounts has been measured: 366 posts, no tool run.

## 11. Top 10 actions

| #   | Action                                                                                | Impact | Confidence | Effort   | Cost  | Priority | Who    |
| --- | ------------------------------------------------------------------------------------- | ------ | ---------- | -------- | ----- | -------- | ------ |
| 1   | One real purchase and refund of the 7-day pass                                        | high   | high       | 10 min   | $0.50 | P0       | owner  |
| 2   | Get English `/edit-pdf` indexed; merge `/pdf-editor` into it                          | high   | medium     | half day | $0    | P1       | Claude |
| 3   | 10 independent listings and links (AlternativeTo, SaaSHub, Launching Next and others) | high   | medium     | 2 h/week | $0    | P1       | owner  |
| 4   | 3 real community answers a week, linking to `/edit-pdf`                               | medium | medium     | 1 h/week | $0    | P1       | owner  |
| 5   | Keep the buyer's goal through sign-up; Buy buttons in the upgrade dialog              | medium | high       | 1 day    | $0    | P1       | Claude |
| 6   | Funnel events with the visit's source (section 15)                                    | medium | high       | 1 day    | $0    | P1       | Claude |
| 7   | Stop daily social posting; freeze design and new-tool work                            | medium | high       | none     | $0    | P1       | both   |
| 8   | Pricing page: refund promise, company block, honest Pro list, hide Enterprise         | medium | low        | half day | $0    | P2       | both   |
| 9   | Store add-on (Edge first)                                                             | medium | low        | 2 days   | $0–$5 | P2       | Claude |
| 10  | One page and three guides for "edit a scanned PDF" in English, French and Arabic      | medium | low        | 2 days   | $0    | P2       | Claude |

P3, not now: restyling, more languages, more tools, AI features, AdSense.

## 12. First 30 days: make the site ready to earn and be found

- Owner: action 1 in week 1. Then 10 listings submitted, at least 5 live. 12 community answers.
- Claude: actions 2, 5 and 6, then 7 (reduce the social system to one weekly post).
- Measure on day 30: `/edit-pdf` indexed (yes or no); independent linking sites (target 5); Google clicks a week
  (target 10); tool users a month (target 100); paywall views (first real number).

## 13. Days 31 to 60: bring qualified visitors

Experiments (each: one change, one number, one decision):

| Exp. | Hypothesis                                              | Action                                           | Success after 4 weeks               | If it fails                         |
| ---- | ------------------------------------------------------- | ------------------------------------------------ | ----------------------------------- | ----------------------------------- |
| A    | Scanned-PDF editing attracts searchers Google will show | action 10                                        | 100+ impressions on editing queries | stop writing pages; links only      |
| B    | Community answers bring tool users                      | action 4, labelled links                         | 30+ visits, 10+ runs                | halve the time; move it to listings |
| C    | A paywall most users meet sells passes                  | Free limit 1 download a day for half of visitors | needs 300 editor users; 2+ sales    | keep 3 a day                        |
| D    | A store listing brings users                            | action 9                                         | 50 installs, 20 runs                | do not build a Chrome version       |

Targets on day 60: 30 Google clicks a week, 400 tool users a month, first 1 to 3 sales.

## 14. Days 61 to 90: grow what worked

- Keep only the channel that produced tool runs; drop the others.
- With 300+ editor users: run experiment C and compare pass against monthly from real sales.
- Add a renewal reason to Pro only if invoice or resume users return (measured, section 15).

**Forecast (no guarantee)**

|                      | Conservative        | Base          | Optimistic   |
| -------------------- | ------------------- | ------------- | ------------ |
| Revenue in month 3   | $0 to $10           | $20 to $60    | $80 to $150  |
| $200 a month reached | not by search alone | month 9 to 15 | month 5 to 7 |

**Stop rule on day 90:** fewer than 10 Google clicks a week and fewer than 150 tool users a month, despite 10
live links and 30 community answers, means web search is not opening for this domain. Then put the website in
maintenance and move the effort to store and app distribution, instead of building more.

## 15. Revenue dashboard (minimum)

One weekly table: human visitors (scraper countries and data centres removed), tool users, completed runs by
tool, paywall views, Buy clicks, checkout starts, purchases, MRR, cash by plan, cancellations, and the source of
each row.

| Step                         | Today                            | To add                                                      |
| ---------------------------- | -------------------------------- | ----------------------------------------------------------- |
| Landing visit, pricing view  | tracked                          | nothing                                                     |
| File selected, run started   | missing                          | one "start" event per tool                                  |
| Run completed                | tracked                          | nothing                                                     |
| Paywall shown, Buy clicked   | missing                          | two events                                                  |
| Checkout started             | only in Stripe                   | record it on the server, with tool and source               |
| Purchase, activation, cancel | in billing tables                | show them in the same table                                 |
| Source of a buyer            | lost at sign-up                  | carry the landing source (site name only) into the checkout |
| Returning visitor            | missing (identity changes daily) | a "first seen this week" flag in the browser, no identity   |

No file names, document text or personal data in any event.

## 16. What not to do

- No more design passes, new tools or editor rounds until 500 people a month use a tool.
- No new guides until Google indexes the existing ones (0 of 252).
- No daily Reels, TikTok, Instagram or LinkedIn posts.
- No price cuts, and no tighter paywall before 300 editor users.
- No AdSense request before real traffic (4 refusals already).
- No promotion of Enterprise.
- **No pages aimed at searches such as "edit bank statement", "edit payslip" or "edit certificate".** The earlier
  plan listed such examples. That traffic wants forged documents; it risks the Stripe account and legal trouble.
  Position scan editing on one's own documents: typos, dates, forms, translations.

## 17. Final recommendation: first, second, third

1. **This week: prove the till works and stop the waste.** The owner buys and refunds one pass. Engineering is
   frozen except actions 2, 5 and 6. Daily social posting stops.
2. **Next 60 days: earn visibility for one promise only**, "change the text in a PDF, even a scan, without
   Adobe". The English `/edit-pdf` page gets indexed, 10 real links, 3 real answers a week. Nothing else.
3. **Day 90: decide with numbers.** If search has opened (10+ clicks a week, 150+ tool users), tighten the
   paywall and sell passes. If it has not, stop building the website and take the editor to the stores.

Honest size of the opportunity: $200 a month is reachable, but it needs about 100 times today's users. On the
base case that is 9 to 15 months of steady, narrow work, most of it outside the code.

## What Claude can do directly, and what needs the owner

| Claude, on the owner's word                                 | Owner only                                                                                |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Actions 2, 5, 6, 9, 10; honest Pro list on the pricing page | The real purchase and refund                                                              |
| Reduce the social system to weekly                          | Listings and community answers (his accounts, his words)                                  |
| Weekly numbers with `scripts/business-metrics.mjs`          | Decisions: refund promise, Lifetime AI allowance, hide Enterprise, VAT, the $5 Chrome fee |

## Sources

- Live database, Stripe (read-only) and server settings: `scripts/business-metrics.mjs`, run 2026-12-13 14:31 UTC.
- Search Console, properties `https://pdf-nova.com/` and `sc-domain:pdf-nova.com`, read 2026-12-13.
- Marketing results: `MARKETING AGENT/docs/GROWTH.md`; `docs/seo/SEO_RECOVERY_2026-12-11.md`;
  `docs/DECISION_2026-11-25.md`.
- Competitor prices, official pages read 2026-12-13: ilovepdf.com/pricing, sejda.com/pricing,
  pdfcandy.com/pricing.html, xodo.com/pricing, pdfgear.com, pdf24.org. Traffic estimate: semrush.com.
