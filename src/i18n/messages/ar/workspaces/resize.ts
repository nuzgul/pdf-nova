import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/resize.ts). Missing or '' keys fall back to English. */
const resize: DeepPartial<WorkspaceMessages['resize']> = {
  size: {
    // Target page size
    title: 'حجم الصفحة المستهدف',
    // Page size
    label: 'حجم الصفحة',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'US Letter (8.5 × 11 in)',
    // US Legal (8.5 × 14 in)
    legal: 'US Legal (8.5 × 14 in)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Tabloid (11 × 17 in)
    tabloid: 'Tabloid (11 × 17 in)',
    // Orientation
    orientation: 'الاتجاه',
    // Match page
    auto: 'مطابقة الصفحة',
    // Portrait
    portrait: 'عمودي',
    // Landscape
    landscape: 'أفقي',
  },
  preview: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Now {width} × {height} mm
    now: 'الحجم الحالي {width} × {height} mm',
  },
  export: {
    // Export
    title: 'التصدير',
    // Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
    note: 'يتم تغيير مقياس كل صفحة بشكل متناسب وتوسيطها على الحجم الجديد. يبقى النص حادًا وقابلًا للتحديد.',
    // Resize & Download
    run: 'تغيير الحجم والتنزيل',
  },
  steps: {
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    // Resizing pages…
    resizing: 'جارٍ تغيير حجم الصفحات…',
  },
};

export default resize;
