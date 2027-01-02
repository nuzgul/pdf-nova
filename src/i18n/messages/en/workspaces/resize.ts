/** Resize PDF Pages workspace (src/features/resize). */
const resize = {
  /** Left column. */
  size: {
    title: 'Target page size',
    /** Accessible name of the group of page sizes. */
    label: 'Page size',
    /** Names of the page sizes (paper formats keep their standard names; dimensions in the unit used locally). */
    a4: 'A4 (210 × 297 mm)',
    letter: 'US Letter (8.5 × 11 in)',
    legal: 'US Legal (8.5 × 14 in)',
    a3: 'A3 (297 × 420 mm)',
    a5: 'A5 (148 × 210 mm)',
    tabloid: 'Tabloid (11 × 17 in)',
    orientation: 'Orientation',
    /** "Match page": each page keeps its own orientation. */
    auto: 'Match page',
    portrait: 'Portrait',
    landscape: 'Landscape',
  },

  /** Centre column. */
  preview: {
    choose: 'Choose a PDF',
    /** Label on the preview: current size of the page shown. {width} and {height} are numbers in millimetres. */
    now: 'Now {width} × {height} mm',
  },

  /** Right column. */
  export: {
    title: 'Export',
    note: 'Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.',
    run: 'Resize & Download',
  },

  /** Progress steps. */
  steps: {
    reading: 'Reading file…',
    resizing: 'Resizing pages…',
  },
};

export default resize;
