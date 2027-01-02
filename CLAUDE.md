@AGENTS.md

# PDF NOW web — working notes for Claude Code

Read the top of `docs/HANDOFF.md` first (newest entries, ~80 lines); grep the rest only when needed.
Deploy (OVH VPS, https://pdf-nova.com), owner decisions and Windows gotchas (not auto-loaded in this folder):
`C:\Users\NazGouL\.claude\projects\C--claude-pdf-nova\memory\pdf-nova-web.md` — read it before any deploy/server work.
Project folder: `C:\claude\pdf-nova` (since 2026-10-15). Live site: https://pdf-nova.com (OVH VPS, domain root).
History: older entries further down HANDOFF.md, product history in `docs/conversation.md`, the owner's local-chat requests
(full text) in `docs/history/owner-requests.md` — search them, don't read whole.
Keep command output short: pipe builds/tests through `tail -40` or filter for errors.

## Commands

- `npm run dev` (icons regenerate automatically) · `npm run build && npm start`
- Verify before committing: `npm run typecheck && npm run lint && npm test`
- E2E: `npm run build` then `npm run test:e2e` (add `-- --project=desktop` to skip mobile). Kill stale servers by PID
  first; don't `pkill -f "next start"` from a shell whose command line contains that string.
- `npm run check:bundles` (needs `npm start` on :3000) after adding a workspace or a heavy import.
- Deploy to pdf-nova.com: push the commit as `claude/inspiring-galileo-9g9wm8`, then `bash scripts/deploy.sh <label>`
  from Git Bash. It runs the checks, backups, stale-file check, verified upload, build, health/smoke checks, image
  pruning, and adds a `deploy-<stamp>` tag. `/api/health` shows the live `revision`. CI (`.github/workflows/ci.yml`) is manual-only (Actions billing); deploy.sh runs the dependency audit.
- `npm run knip` (config: `knip.json`) lists unused files, exports and dependencies. Run it after removing or moving code; it should report nothing.
- i18n: `npm run i18n:extract` after changing tools in the registry, `npm run i18n:check` for translation gaps
  (see `docs/I18N.md`).

## Conventions

- Server Components by default. Client code lives in `features/*` with `'use client'`, and each tool workspace is
  loaded through `features/tools/ToolWorkspace.tsx` (`next/dynamic`). Keep pdf-lib/pdf.js imports inside
  workspaces or `lib/pdf`, never in shared layout code.
- Tools are data: add or change them in `features/tools/registry/*.ts`. Status `live` requires an e2e test.
  `needs-backend` requires an API route and provider. The registry unit test enforces workspace wiring.
- Icons: server `<Icon name="…">`, client `ic_*` imports + `<SvgIcon d={…}>`. Avoid conditional icon-name
  strings. The generator only sees literals.
- Styling: design-token classes from `src/styles/tokens.css` (there is no `text-title-lg`; use `text-headline-sm`).
  Run `npm run format` so Tailwind classes are sorted.
- Languages (`docs/I18N.md`): pages live in `src/app/[lang]/`; no hard-coded UI text — English goes in
  `src/i18n/messages/en/*` (`getT()` on the server, `useI18n()` in client code), links use `@/i18n/Link` with
  locale-free hrefs, layouts use logical `ms-/me-/ps-/pe-/start-/end-` classes (Arabic is right-to-left).
- Free/Pro decisions go through `EntitlementService` only.
- API routes: wrap with `apiRoute()`, throw `ApiError` with a user-facing message, call `resolveSubject()` and
  `EntitlementService.assert()`, and read uploads with `readUpload()`.

## Hard rules

- No fake features, results, stats or certifications. Replace Stitch mock data with real state or an honest empty
  or not-configured state.
- Never commit secrets or `.env*` files (except `.env.example` with placeholder names).
- Never expose provider keys to the browser. Read env only via `src/lib/env.ts` (`server-only`).
- Never log document contents, extracted text, file names, passwords or request bodies.
- Don't claim a screen "matches Stitch" unless you compared it side by side (`npm run design:compare`).

## Communication & Context Efficiency Policy (owner rule, 2026-10-14)

Minimal progress updates
- Work silently. Do not narrate actions, commands, tool calls, tests, file edits or implementation steps; no
  repetitive messages ("Running tests", "Checking files", "Updating documentation").
- Speak only when: input/authorization is needed, a critical blocker stops progress, a major decision needs approval,
  or the task is complete. Don't repeat what the conversation or project files already say. No long explanations,
  unnecessary summaries or verbose commentary.

Final response format (end of each task, under ~150 words)
- Status: SUCCESS / PARTIAL / FAILED
- Changes: brief summary, max 3 bullets
- Tests: PASS / FAIL / NOT RUN
- Blockers: only if applicable
- Next steps: only if required

Context and token optimization
- Prefer targeted reads, searches and commands over repository dumps; filter command output; report errors concisely.
- Don't print full logs, build output, diffs or file contents unless essential; don't re-read unchanged files; don't
  explain obvious implementation decisions.
- Keep full testing, validation, security and code quality. Never hide critical failures or skip necessary work to
  save tokens.

Every session: follow this file automatically; read docs/HANDOFF.md when resuming unfinished work; update HANDOFF.md
only when meaningful project state changes; give one concise final report after the task.

## Commands for the owner

Commands for the owner (owner rule, 2026-10-15): every command given to the owner must work as-is in HIS terminal
— Windows PowerShell 5.1 (French), usually the Claude app's Terminal panel. No bash syntax (no `&&`, `~`, heredocs,
`$VAR`); one command per code block tagged `powershell`; full paths for tools not on PATH (ssh is
`& 'C:\Program Files\Git\usr\bin\ssh.exe' -i $HOME\.ssh\saber_vps ...`); start with `Set-Location` when the folder
matters; run the command (or its harmless part) in PowerShell yourself first when possible.
