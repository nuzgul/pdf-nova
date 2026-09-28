import type { ToolDefinition } from '../types';
import { ACCEPT_PDF, benefitLocal, benefitNoAccount, faqFree, faqLocalPrivacy } from './shared';

export const organizeTools: ToolDefinition[] = [
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    icon: 'call_merge',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'merge',
    summary: 'Combine multiple PDFs into a single document in the order you choose.',
    cta: 'Merge Files',
    accept: ACCEPT_PDF,
    multiple: true,
    stitchScreen: 'pdf_now_merge_collate_studio',
    featured: 5,
    seo: {
      title: 'Merge PDF Files Online — Free & Private',
      description:
        'Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.',
      h1: 'Merge PDF Files Online',
      intro:
        'Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.',
    },
    howTo: [
      'Add two or more PDF files, or drop them onto the page.',
      'Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.',
      'Select “Merge PDF” and download the combined file.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'format_list_numbered',
        title: 'Pick exactly which pages',
        body: 'Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.',
      },
      {
        icon: 'bookmarks',
        title: 'Keeps pages intact',
        body: 'Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Merge PDF'),
      faqLocalPrivacy,
      {
        q: 'How many PDFs can I merge at once?',
        a: 'There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.',
      },
      {
        q: 'Can I merge only some pages of each PDF?',
        a: 'Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.',
      },
      {
        q: 'Will merging reduce the quality of my PDFs?',
        a: 'No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.',
      },
    ],
    related: ['split-pdf', 'organize-pdf', 'compress-pdf', 'remove-blank-pages', 'add-page-numbers'],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    icon: 'call_split',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'split',
    summary: 'Extract page ranges or split every page into its own PDF.',
    cta: 'Split Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_split_range_extraction_studio',
    featured: 6,
    seo: {
      title: 'Split PDF — Separate Pages Online for Free',
      description:
        'Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.',
      h1: 'Split PDF Online',
      intro:
        'Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.',
    },
    howTo: [
      'Choose the PDF you want to split.',
      'Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.',
      'Select “Split PDF” and download the resulting files or a ZIP archive.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'content_cut',
        title: 'Flexible split modes',
        body: 'Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.',
      },
      {
        icon: 'folder_zip',
        title: 'One-click ZIP download',
        body: 'When a split produces several files, download them together as a single ZIP archive with clear file names.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Split PDF'),
      faqLocalPrivacy,
      {
        q: 'How do I write page ranges?',
        a: 'Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.',
      },
      {
        q: 'Does splitting change the content of my pages?',
        a: 'No. Pages are copied without modification, so text remains searchable and images keep their original quality.',
      },
    ],
    related: ['merge-pdf', 'extract-pdf-pages', 'delete-pdf-pages', 'organize-pdf'],
  },
  {
    slug: 'organize-pdf',
    name: 'Organize PDF',
    icon: 'drag_indicator',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'organize',
    summary: 'Reorder, rotate and delete pages with a visual thumbnail grid.',
    cta: 'Organize Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_organize_page_manager_studio',
    seo: {
      title: 'Organize PDF Pages — Reorder, Rotate & Delete',
      description:
        'Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.',
      h1: 'Organize PDF Pages',
      intro:
        'See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.',
    },
    howTo: [
      'Open your PDF — every page appears as a thumbnail.',
      'Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.',
      'Select “Save PDF” to download the reorganized document.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'grid_view',
        title: 'Visual page grid',
        body: 'Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.',
      },
      {
        icon: 'keyboard',
        title: 'Keyboard accessible',
        body: 'Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.',
      },
    ],
    faqs: [
      faqFree('Organize PDF'),
      faqLocalPrivacy,
      {
        q: 'Can I undo a change?',
        a: 'Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.',
      },
    ],
    related: ['rotate-pdf', 'delete-pdf-pages', 'merge-pdf', 'split-pdf'],
  },
  {
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    icon: 'rotate_right',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'organize',
    summary: 'Rotate all pages or individual pages by 90°, 180° or 270°.',
    cta: 'Rotate Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_organize_page_manager_studio',
    seo: {
      title: 'Rotate PDF Pages Online — Free & Permanent',
      description:
        'Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.',
      h1: 'Rotate PDF Pages',
      intro:
        'Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.',
    },
    howTo: [
      'Open the PDF with the pages you want to rotate.',
      'Rotate all pages at once, or select individual pages and rotate them left or right.',
      'Select “Save PDF” to download the corrected file.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'rotate_90_degrees_cw',
        title: 'Permanent rotation',
        body: 'The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Rotate PDF'),
      faqLocalPrivacy,
      {
        q: 'Is the rotation permanent?',
        a: 'Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.',
      },
    ],
    related: ['organize-pdf', 'crop-pdf', 'merge-pdf', 'scan-to-pdf'],
  },
  {
    slug: 'delete-pdf-pages',
    name: 'Delete PDF Pages',
    icon: 'delete_sweep',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'organize',
    summary: 'Remove unwanted pages from a PDF and save the rest.',
    cta: 'Delete Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_organize_page_manager_studio',
    seo: {
      title: 'Delete Pages from PDF — Remove Pages Online',
      description:
        'Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.',
      h1: 'Delete Pages from a PDF',
      intro:
        'Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.',
    },
    howTo: [
      'Open the PDF you want to edit.',
      'Click the pages you want to remove (or type a range like 2-4, 9).',
      'Select “Save PDF” to download the document without those pages.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'visibility',
        title: 'See before you delete',
        body: 'Thumbnails make it easy to confirm you are removing the right pages before anything is saved.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Delete PDF Pages'),
      faqLocalPrivacy,
      {
        q: 'Does deleting pages reduce the file size?',
        a: 'Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.',
      },
    ],
    related: ['remove-blank-pages', 'extract-pdf-pages', 'organize-pdf', 'split-pdf'],
  },
  {
    slug: 'extract-pdf-pages',
    name: 'Extract PDF Pages',
    icon: 'content_cut',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'split',
    summary: 'Pull selected pages out of a PDF into a new document.',
    cta: 'Extract Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_split_range_extraction_studio',
    seo: {
      title: 'Extract Pages from PDF — Save Selected Pages',
      description:
        'Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.',
      h1: 'Extract Pages from a PDF',
      intro:
        'Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.',
    },
    howTo: [
      'Open the PDF that contains the pages you need.',
      'Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.',
      'Select “Extract pages” to download them as one new PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'description',
        title: 'Original stays untouched',
        body: 'A new file is created with the selected pages; your source document is never modified.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Extract PDF Pages'),
      faqLocalPrivacy,
      {
        q: 'What is the difference between extract and split?',
        a: 'Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.',
      },
    ],
    related: ['split-pdf', 'delete-pdf-pages', 'merge-pdf', 'pdf-to-jpg'],
  },
  {
    slug: 'remove-blank-pages',
    name: 'Remove Blank Pages',
    icon: 'find_replace',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'remove-blank',
    summary: 'Detect and remove empty pages — ideal for duplex scans.',
    cta: 'Remove Blanks',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_remove_blank_pages_quality_triage_studio',
    seo: {
      title: 'Remove Blank Pages from PDF Automatically',
      description:
        'Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.',
      h1: 'Remove Blank Pages from PDF',
      intro:
        'Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.',
    },
    howTo: [
      'Open a scanned or exported PDF.',
      'Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.',
      'Select “Remove blank pages” and download the cleaned PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'tune',
        title: 'Adjustable sensitivity',
        body: 'Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.',
      },
      {
        icon: 'fact_check',
        title: 'You stay in control',
        body: 'Detected pages are shown for review first, so nothing important is removed by mistake.',
      },
    ],
    faqs: [
      faqFree('Remove Blank Pages'),
      faqLocalPrivacy,
      {
        q: 'How does blank page detection work?',
        a: 'Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.',
      },
    ],
    related: ['delete-pdf-pages', 'scan-to-pdf', 'compress-pdf', 'organize-pdf'],
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF',
    icon: 'compress',
    category: 'organize',
    feature: 'compress.local',
    processing: 'local',
    status: 'planned',
    workspace: 'compress',
    summary: 'Reduce PDF file size by optimising images and file structure.',
    cta: 'Reduce Size',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_compress_multi_tier_optimization_engine',
    featured: 8,
    seo: {
      title: 'Compress PDF — Reduce PDF File Size Online',
      description:
        'Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.',
      h1: 'Compress PDF Files',
      intro:
        'Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.',
    },
    howTo: [
      'Open the PDF you want to make smaller.',
      'Choose a compression level: high quality, balanced or maximum compression.',
      'Compare the before and after size and download the compressed PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'image',
        title: 'Smart image recompression',
        body: 'Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.',
      },
      {
        icon: 'analytics',
        title: 'Honest results',
        body: 'You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Compress PDF'),
      faqLocalPrivacy,
      {
        q: 'How much smaller will my PDF get?',
        a: 'It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.',
      },
      {
        q: 'Will compression make text blurry?',
        a: 'No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.',
      },
    ],
    related: ['merge-pdf', 'pdf-to-jpg', 'split-pdf', 'remove-pdf-metadata'],
  },
  {
    slug: 'crop-pdf',
    name: 'Crop PDF',
    icon: 'crop',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'crop',
    summary: 'Trim margins and white space from PDF pages.',
    cta: 'Crop Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_precision_crop_margin_studio',
    seo: {
      title: 'Crop PDF — Trim Margins & White Space Online',
      description:
        'Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.',
      h1: 'Crop PDF Pages',
      intro:
        'Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.',
    },
    howTo: [
      'Open the PDF you want to crop.',
      'Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.',
      'Apply to all pages or the current page, then download the cropped PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'straighten',
        title: 'Precise margins',
        body: 'Enter exact values in millimetres or points for consistent results across every page.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Crop PDF'),
      faqLocalPrivacy,
      {
        q: 'Does cropping delete the hidden content?',
        a: 'Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.',
      },
    ],
    related: ['resize-pdf', 'rotate-pdf', 'redact-pdf', 'compress-pdf'],
  },
  {
    slug: 'resize-pdf',
    name: 'Resize PDF Pages',
    icon: 'aspect_ratio',
    category: 'organize',
    feature: 'pages.basic',
    processing: 'local',
    status: 'planned',
    workspace: 'resize',
    summary: 'Change page size to A4, US Letter, Legal and more.',
    cta: 'Resize Pages',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_precision_crop_margin_studio',
    seo: {
      title: 'Resize PDF Pages to A4, Letter or Legal',
      description:
        'Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.',
      h1: 'Resize PDF Pages',
      intro:
        'Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.',
    },
    howTo: [
      'Open the PDF you want to resize.',
      'Choose a target page size and orientation.',
      'Select “Resize PDF” and download the result.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'fit_screen',
        title: 'Scaled to fit',
        body: 'Content is scaled proportionally and centred, so nothing is stretched or cut off.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Resize PDF'),
      faqLocalPrivacy,
      {
        q: 'Will the text still be selectable?',
        a: 'Yes. Pages are scaled as vector content, so text stays sharp and selectable.',
      },
    ],
    related: ['crop-pdf', 'merge-pdf', 'compress-pdf', 'add-page-numbers'],
  },
];
