// Builds the clean demo document used in the promo (fictional company, no personal data).
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const { createCanvas } = require('@napi-rs/canvas');
const fs = require('node:fs');

function chartPng() {
  const W = 900, H = 420, c = createCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  const data = [42, 58, 51, 74, 88, 96];
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const left = 90, bottom = 340, top = 40, right = W - 40;
  g.strokeStyle = '#e4e2df'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { const y = bottom - ((bottom - top) * i) / 4; g.beginPath(); g.moveTo(left, y); g.lineTo(right, y); g.stroke(); }
  g.fillStyle = '#605d61'; g.font = '22px Arial';
  for (let i = 0; i <= 4; i++) { const y = bottom - ((bottom - top) * i) / 4; g.textAlign = 'right'; g.fillText(String(i * 25) + '%', left - 14, y + 8); }
  const bw = (right - left) / data.length;
  data.forEach((v, i) => {
    const h = ((bottom - top) * v) / 100;
    const x = left + i * bw + bw * 0.22;
    g.fillStyle = i === data.length - 1 ? '#c9201d' : '#1b1c1a';
    g.fillRect(x, bottom - h, bw * 0.56, h);
    g.fillStyle = '#605d61'; g.textAlign = 'center'; g.fillText(labels[i], x + bw * 0.28, bottom + 32);
  });
  g.fillStyle = '#1b1c1a'; g.font = 'bold 24px Arial'; g.textAlign = 'left';
  g.fillText('Customer adoption, first half', left, 26);
  return c.toBuffer('image/png');
}

(async () => {
  const pdf = await PDFDocument.create();
  pdf.setTitle('Project Proposal — Nova Workspace');
  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.106, 0.11, 0.102), grey = rgb(0.376, 0.365, 0.38), red = rgb(0.788, 0.125, 0.114);
  const p = pdf.addPage([595, 842]);
  // header band
  p.drawRectangle({ x: 0, y: 782, width: 595, height: 60, color: rgb(0.984, 0.976, 0.965) });
  p.drawRectangle({ x: 60, y: 782, width: 36, height: 4, color: red });
  p.drawText('NORTHWIND STUDIO', { x: 60, y: 800, size: 9, font: bold, color: grey });
  p.drawText('Proposal 2026-07', { x: 450, y: 800, size: 9, font: reg, color: grey });

  p.drawText('Project Proposal', { x: 60, y: 724, size: 28, font: bold, color: ink });
  p.drawText('Nova Workspace Redesign', { x: 60, y: 698, size: 15, font: reg, color: grey });
  p.drawText('Status: Draft', { x: 60, y: 668, size: 12, font: bold, color: red });

  const para = [
    'This proposal outlines the redesign of the Nova workspace for distributed teams.',
    'The goal is a calmer, faster interface that reduces onboarding time and keeps',
    'every document, note and review in one shared place.',
  ];
  para.forEach((l, i) => p.drawText(l, { x: 60, y: 632 - i * 17, size: 11.5, font: reg, color: ink }));

  p.drawText('Key objectives', { x: 60, y: 560, size: 13, font: bold, color: ink });
  const bullets = [
    'Reduce onboarding time from two weeks to three days.',
    'Unify documents, comments and approvals in a single view.',
    'Deliver a responsive layout for desktop, tablet and mobile.',
  ];
  bullets.forEach((l, i) => {
    p.drawCircle({ x: 66, y: 538 - i * 18 + 4, size: 2.2, color: red });
    p.drawText(l, { x: 78, y: 538 - i * 18, size: 11.5, font: reg, color: ink });
  });

  // table
  const ty = 462;
  p.drawText('Timeline & budget', { x: 60, y: ty + 14, size: 13, font: bold, color: ink });
  const rows = [
    ['Phase', 'Timeline', 'Budget'],
    ['Discovery & research', 'July', '8,000 EUR'],
    ['Design system', 'August', '16,000 EUR'],
    ['Implementation', 'September – October', '24,000 EUR'],
  ];
  rows.forEach((r, i) => {
    const y = ty - 14 - i * 22;
    if (i === 0) p.drawRectangle({ x: 60, y: y - 7, width: 475, height: 22, color: rgb(0.937, 0.933, 0.922) });
    else p.drawLine({ start: { x: 60, y: y - 7 }, end: { x: 535, y: y - 7 }, thickness: 0.6, color: rgb(0.898, 0.875, 0.843) });
    const f = i === 0 ? bold : reg;
    p.drawText(r[0], { x: 70, y, size: 10.5, font: f, color: ink });
    p.drawText(r[1], { x: 270, y, size: 10.5, font: f, color: ink });
    p.drawText(r[2], { x: 440, y, size: 10.5, font: f, color: ink });
  });
  p.drawText('Estimated total: 48,000 EUR', { x: 60, y: ty - 118, size: 11.5, font: bold, color: ink });

  // chart image
  const img = await pdf.embedPng(chartPng());
  const iw = 300, ih = (iw * 420) / 900;
  p.drawImage(img, { x: 60, y: 160, width: iw, height: ih });

  // signature block
  p.drawText('Approved by', { x: 380, y: 240, size: 10.5, font: bold, color: ink });
  p.drawLine({ start: { x: 380, y: 180 }, end: { x: 535, y: 180 }, thickness: 0.8, color: ink });
  p.drawText('Signature', { x: 380, y: 166, size: 9, font: reg, color: grey });
  p.drawText('Date', { x: 380, y: 126, size: 9, font: reg, color: grey });
  p.drawLine({ start: { x: 380, y: 140 }, end: { x: 535, y: 140 }, thickness: 0.8, color: ink });

  p.drawText('Northwind Studio  ·  Page 1 of 2', { x: 60, y: 48, size: 8.5, font: reg, color: grey });

  // page 2
  const q = pdf.addPage([595, 842]);
  q.drawRectangle({ x: 0, y: 782, width: 595, height: 60, color: rgb(0.984, 0.976, 0.965) });
  q.drawRectangle({ x: 60, y: 782, width: 36, height: 4, color: red });
  q.drawText('NORTHWIND STUDIO', { x: 60, y: 800, size: 9, font: bold, color: grey });
  q.drawText('Scope & deliverables', { x: 60, y: 724, size: 22, font: bold, color: ink });
  const s = [
    'Discovery: interviews with eight teams, usage analytics and a review of the current workspace.',
    'Design system: tokens, typography, components and accessible colour roles.',
    'Implementation: desktop and mobile layouts, shared documents, comments and approvals.',
    'Handover: documentation, training sessions and a four-week support window.',
  ];
  s.forEach((l, i) => q.drawText(l, { x: 60, y: 684 - i * 20, size: 11, font: reg, color: ink }));
  q.drawText('Northwind Studio  ·  Page 2 of 2', { x: 60, y: 48, size: 8.5, font: reg, color: grey });

  const out = process.argv[2];
  fs.writeFileSync(out, await pdf.save());
  console.log('wrote', out);
})();
