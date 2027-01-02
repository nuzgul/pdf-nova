import { readFile } from 'node:fs/promises';
import { test, expect, type Locator, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90000 });

async function downloaded(page: Page, button: Locator) {
  const pending = page.waitForEvent('download');
  await button.click();
  return new Uint8Array(await readFile((await (await pending).path())!));
}
async function pdfText(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({
    data: bytes.slice(),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const page = await pdf.getPage(1);
  const text = (await page.getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join(' ');
  await pdf.loadingTask.destroy();
  return text;
}
/** The tool opens on two choices; this picks one and returns the tool region. */
async function openTool(page: Page, choice: 'create' | 'analyse') {
  const tool = page.getByRole('region', { name: 'Resume Builder tool' });
  await tool
    .getByRole('button', { name: choice === 'create' ? /^Create a resume/ : /^Edit & analyse my resume/ })
    .click();
  return tool;
}

test('the tool opens on two choices: create, or edit & analyse', async ({ page }) => {
  await page.goto('/resume-builder');
  const tool = page.getByRole('region', { name: 'Resume Builder tool' });
  await expect(tool.getByRole('heading', { name: 'What would you like to do?' })).toBeVisible();
  await expect(tool.getByRole('button', { name: /^Create a resume/ })).toBeVisible();
  await tool.getByRole('button', { name: /^Edit & analyse my resume/ }).click();
  await expect(tool.getByText('Editing & analysing a resume')).toBeVisible();
  await expect(tool.getByRole('heading', { name: 'ATS score' })).toBeVisible();
  await expect(tool.getByRole('button', { name: 'Quick fix with AI', exact: true })).toBeVisible();
  await expect(tool.getByLabel('Full name', { exact: true })).toHaveCount(0);
  await tool.getByRole('button', { name: 'Change', exact: true }).click();
  await expect(tool.getByRole('heading', { name: 'What would you like to do?' })).toBeVisible();
});

test('Create shows the form, designs, preview and the check panels', async ({ page }) => {
  await page.goto('/resume-builder');
  const tool = await openTool(page, 'create');
  await expect(tool.getByLabel('Full name', { exact: true })).toBeVisible();
  await expect(tool.getByRole('button', { name: /^Classic Finance Resume/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(tool.getByRole('heading', { name: 'ATS score' })).toBeVisible();
  await expect(tool.getByRole('heading', { name: 'AI review' })).toBeVisible();
});

test('a Free design downloads a PDF that contains the typed name, and the draft survives a reload', async ({
  page,
}) => {
  await page.goto('/resume-builder');
  const tool = await openTool(page, 'create');
  await tool.getByLabel('Full name', { exact: true }).fill('Sam Example');
  await tool.getByLabel('Email', { exact: true }).fill('sam@example.com');
  await tool.getByRole('button', { name: 'Add a job' }).click();
  await tool.getByLabel('Job title', { exact: true }).fill('Data Analyst');
  await expect(tool.getByText(/Page 1 of 1/)).toBeVisible();
  const bytes = await downloaded(page, tool.getByRole('button', { name: 'Download PDF', exact: true }));
  const text = await pdfText(bytes);
  expect(text).toContain('Sam Example');
  expect(text).toContain('Data Analyst');
  await page.reload();
  const again = await openTool(page, 'create');
  await expect(again.getByLabel('Full name', { exact: true })).toHaveValue('Sam Example');
});

test('Load sample fills the form and the ATS design asks for Pro before downloading', async ({ page }) => {
  await page.goto('/resume-builder');
  const tool = await openTool(page, 'create');
  await tool.getByRole('button', { name: 'Load sample', exact: true }).click();
  await expect(tool.getByLabel('Full name', { exact: true })).toHaveValue('Daniel Price');
  const card = tool.getByRole('button', { name: 'ATS-Safe Resume (Pro)', exact: true });
  await card.click();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  let downloads = 0;
  page.on('download', () => downloads++);
  await tool.getByRole('button', { name: 'Download PDF', exact: true }).click();
  await expect(tool.getByRole('link', { name: 'See plans' }).first()).toBeVisible();
  expect(downloads).toBe(0);
});

test('guests see the Pro notice on the ATS score, the AI review and the quick fix instead of results', async ({
  page,
}) => {
  let aiCalls = 0;
  await page.route('**/api/ai/resume', (route) => {
    aiCalls++;
    return route.continue();
  });
  await page.goto('/resume-builder');
  const tool = await openTool(page, 'create');
  await tool.getByLabel('Full name', { exact: true }).fill('Sam Example');
  await tool.getByRole('button', { name: 'Rate my resume', exact: true }).click();
  await expect(tool.getByText(/Rating your resume needs the .+ plan/)).toBeVisible();
  await expect(tool.getByRole('img', { name: /ATS score: \d+ out of 100/ })).toHaveCount(0);
  await tool.getByRole('button', { name: 'Find weak points with AI', exact: true }).click();
  await expect(tool.getByText(/The AI review needs the .+ plan/)).toBeVisible();
  await tool.getByRole('button', { name: 'Quick fix with AI', exact: true }).click();
  await expect(tool.getByText(/The AI review needs the .+ plan/)).toBeVisible();
  expect(aiCalls).toBe(0);
});

test('Quick fix with AI puts the rewritten resume in the builder, lists the changes and can be undone', async ({
  page,
}) => {
  // A Pro visitor and an AI answer, both faked: this checks the page, not the AI provider.
  await page.route('**/api/account/me', (route) =>
    route.fulfill({ json: { configured: true, user: { id: 'u1' }, plan: 'pro' } }),
  );
  let sent: { mode?: string; jobAd?: string } = {};
  await page.route('**/api/ai/resume', async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({
      json: {
        mode: 'fix',
        resume: {
          name: 'Sam Example',
          headline: 'Data Analyst',
          email: 'sam@example.com',
          phone: '',
          location: '',
          links: [],
          summary: 'Data analyst who turns raw data into decisions.',
          experience: [
            {
              title: 'Data Analyst',
              org: 'Acme',
              start: '2022',
              end: 'Present',
              bullets: ['Cut report time by [X%] with automated SQL pipelines'],
            },
          ],
          education: [],
          skills: ['SQL', 'Power BI'],
          languages: [],
          certifications: [],
          extra: [],
        },
        changes: ['Rewrote 1 experience bullet to show a result', 'Shortened the summary'],
      },
    });
  });
  await page.goto('/resume-builder');
  const create = await openTool(page, 'create');
  await create.getByLabel('Full name', { exact: true }).fill('Sam Example');
  await create.getByLabel('Summary', { exact: true }).fill('I am a hard working person who did many things.');
  await create.getByRole('button', { name: 'Change', exact: true }).click();
  const tool = await openTool(page, 'analyse');
  await tool.getByLabel('Job ad (optional)').fill('Needs SQL and Power BI');
  await tool.getByRole('button', { name: 'Quick fix with AI', exact: true }).click();

  await expect(tool.getByText('AI improved your resume')).toBeVisible();
  await expect(tool.getByText('Creating a resume')).toBeVisible();
  await expect(tool.getByText('Shortened the summary')).toBeVisible();
  await expect(tool.getByLabel('Summary', { exact: true })).toHaveValue(
    'Data analyst who turns raw data into decisions.',
  );
  expect(sent.mode).toBe('fix');
  expect(sent.jobAd).toBe('Needs SQL and Power BI');

  await tool.getByRole('button', { name: 'Undo quick fix', exact: true }).click();
  await expect(tool.getByLabel('Summary', { exact: true })).toHaveValue(
    'I am a hard working person who did many things.',
  );
  await expect(tool.getByText('AI improved your resume')).toHaveCount(0);
});

test('text pasted from Word or a PDF (symbol bullets, ligatures, arrows) still previews and downloads', async ({
  page,
}) => {
  await page.goto('/resume-builder');
  const tool = await openTool(page, 'create');
  await tool.getByLabel('Full name', { exact: true }).fill('Sam Example');
  await tool.getByLabel('Summary', { exact: true }).fill(' Oﬃce lead → +20% sales ● “team” player 🚀');
  await expect(tool.getByText(/Page 1 of 1/)).toBeVisible();
  const text = await pdfText(await downloaded(page, tool.getByRole('button', { name: 'Download PDF', exact: true })));
  expect(text).toContain('Office lead -> +20% sales');
});

test('on the Arabic page a resume previews and downloads (PDF headings stay in English)', async ({ page }) => {
  await page.goto('/ar/resume-builder');
  await page.getByRole('button', { name: /^إنشاء سيرة ذاتية/ }).click();
  await page.getByLabel('الاسم الكامل', { exact: true }).fill('Sam Example');
  // Before the fix every build failed on the Arabic section headings: no preview, an error on download.
  await expect(page.getByRole('img', { name: /1/ }).first()).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toHaveCount(0);
  const text = await pdfText(await downloaded(page, page.getByRole('button', { name: 'تنزيل PDF', exact: true })));
  expect(text).toContain('Sam Example');
});
