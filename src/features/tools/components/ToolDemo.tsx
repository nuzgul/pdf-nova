import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/icon-map';
import './tool-demo.css';

/**
 * A tool tile's demo (tool-demo.css): a small schematic of what the tool does on the brand's deep red stage —
 * the same look as the home page's Scan to PDF card. Hidden at rest; it plays when the pointer is on the tile,
 * when the tile's link has keyboard focus, or when ToolDemoHint sets `data-play` on the tile. Decorative only
 * (the tile's own name and info button stay the accessible content), so the whole stage is aria-hidden.
 * Shapes are CSS (backgrounds and borders) to keep the 49 tiles light in the page's HTML.
 */

type Doc = 'pdf' | 'doc' | 'xls' | 'ppt' | 'img' | 'png' | 'html' | 'txt' | 'csv' | 'pdfa';
const TAG: Record<Doc, string> = {
  pdf: 'PDF',
  doc: 'DOC',
  xls: 'XLS',
  ppt: 'PPT',
  img: 'JPG',
  png: 'PNG',
  html: 'HTML',
  txt: 'TXT',
  csv: 'CSV',
  pdfa: 'PDF/A',
};

/** A document of kind `k`; `c` adds slot and motion classes. */
function D({ k, c, children }: { k: Doc; c: string; children?: ReactNode }) {
  return (
    <i className={`dc ${k} ${c}`}>
      {children}
      <b className="tg">{TAG[k]}</b>
    </i>
  );
}

/** A plain page (lines drawn by the stylesheet). */
function P({ c, children }: { c: string; children?: ReactNode }) {
  return <i className={`pg ${c}`}>{children}</i>;
}

/** A round glass badge holding an icon. */
function B({ icon, c }: { icon: IconName; c: string }) {
  return (
    <i className={`ib ${c}`}>
      <Icon name={icon} size={14} />
    </i>
  );
}

/** The pointer (same drawing as the home page's editor card). */
function Pointer({ c = '' }: { c?: string }) {
  return (
    <svg className={`cu ${c}`} viewBox="0 0 24 24" width="15" height="15">
      <path d="M5 3.5l13.5 7.6-5.9 1.5-2.6 5.6z" />
    </svg>
  );
}

/** Before → after: the input page, the arrow, the output lifting out of the input and cleaned by a light bar. */
function Convert({ from, to, children }: { from: Doc; to: Doc; children?: ReactNode }) {
  return (
    <>
      <D k={from} c="l in" />
      <i className="ar in" />
      <D k={to} c="r lift">
        <i className="wp" />
        {children}
      </D>
    </>
  );
}

const SCENES: Record<string, () => ReactNode> = {
  // ---- Edit & markup
  'pdf-editor': () => (
    <>
      <P c="c big in">
        <i className="mk wi" />
        <i className="bx in">
          <Pointer />
        </i>
      </P>
      <B icon="title" c="tl in" />
    </>
  ),
  'edit-pdf': () => (
    <P c="c big in">
      <i className="bx ty in">
        <b className="tw">NOVA</b>
        <i className="ca" />
      </i>
    </P>
  ),
  'annotate-pdf': () => (
    <>
      <P c="c big in">
        <i className="mk wi" />
        <i className="ul wi" />
      </P>
      <B icon="chat" c="bb in" />
    </>
  ),
  'add-page-numbers': () => (
    <>
      {[1, 2, 3].map((n) => (
        <P key={n} c={`sm s${n} in`}>
          <b className="pn in">{n}</b>
        </P>
      ))}
    </>
  ),
  'add-header-footer': () => (
    <P c="c big in">
      <i className="hd in" />
      <i className="ft in" />
    </P>
  ),
  'fill-pdf-form': () => (
    <P c="c big in">
      <i className="fl f1">
        <i className="wi" />
      </i>
      <i className="fl f2">
        <i className="wi" />
      </i>
      <i className="cb">
        <Icon name="check" size={10} className="in" />
      </i>
    </P>
  ),

  // ---- Organize
  'merge-pdf': () => (
    <>
      <P c="c a in" />
      <P c="c b in">
        <b className="tg in">PDF</b>
      </P>
    </>
  ),
  'split-pdf': () => (
    <>
      <P c="sm s1 in" />
      <P c="sm s2 in" />
      <P c="sm s3 in" />
      <B icon="content_cut" c="tc in" />
    </>
  ),
  'organize-pdf': () => (
    <>
      <P c="sm s1">
        <b className="pn">1</b>
      </P>
      <P c="sm s2 in">
        <b className="pn">2</b>
      </P>
      <P c="sm s3 in up">
        <b className="pn">3</b>
        <Pointer />
      </P>
    </>
  ),
  'rotate-pdf': () => (
    <>
      <P c="c big in" />
      <B icon="rotate_right" c="tl in" />
    </>
  ),
  'delete-pdf-pages': () => (
    <>
      <P c="sm s1 out" />
      <P c="sm s2 out">
        <B icon="close" c="xb in" />
      </P>
      <P c="sm s3 out" />
    </>
  ),
  'extract-pdf-pages': () => (
    <>
      <P c="l st in" />
      <i className="ar in" />
      <D k="pdf" c="r lift" />
    </>
  ),
  'remove-blank-pages': () => (
    <>
      <P c="sm s1 out" />
      <i className="pg sm s2 bk out" />
      <P c="sm s3 out" />
      <i className="sw" />
    </>
  ),
  'compress-pdf': () => (
    <>
      <P c="c big out" />
      <i className="ch cl in" />
      <i className="ch cr in" />
      <b className="chp in">−70%</b>
    </>
  ),
  'crop-pdf': () => (
    <P c="c big in">
      <i className="cf in" />
    </P>
  ),
  'resize-pdf': () => (
    <>
      <P c="c big rs">
        <i className="hn">
          <Pointer />
        </i>
      </P>
      <i className="dm in" />
    </>
  ),

  // ---- AI
  'ask-pdf': () => (
    <>
      <P c="l in" />
      <i className="bq in" />
      <i className="ba in">
        <i className="dt out" />
        <i className="al wi" />
      </i>
    </>
  ),
  'ask-multiple-pdfs': () => (
    <>
      <P c="l a2 in" />
      <P c="l b2 in" />
      <i className="bq in" />
      <i className="ba in">
        <i className="dt out" />
        <i className="al wi" />
      </i>
    </>
  ),
  'summarize-pdf': () => (
    <>
      <P c="l tall in" />
      <i className="ar in" />
      <i className="cd r lift">
        <Icon name="auto_awesome" size={11} />
        <i className="bl wi" />
      </i>
    </>
  ),
  'translate-pdf': () => (
    <>
      <P c="l in">
        <b className="lc">EN</b>
      </P>
      <B icon="translate" c="mid in" />
      <P c="r lift">
        <i className="wp" />
        <b className="lc in">FR</b>
      </P>
    </>
  ),
  'pdf-study-guide': () => (
    <>
      <P c="l in" />
      <i className="ar in" />
      <i className="fc r k1 in" />
      <i className="fc r k2 fl2">
        <Icon name="check" size={14} />
      </i>
    </>
  ),
  'compare-pdf': () => (
    <>
      <P c="l in">
        <i className="mk del wi" />
      </P>
      <B icon="difference" c="mid in" />
      <P c="r in">
        <i className="mk add wi" />
      </P>
    </>
  ),

  // ---- Convert
  'pdf-to-word': () => <Convert from="pdf" to="doc" />,
  'word-to-pdf': () => <Convert from="doc" to="pdf" />,
  'pdf-to-jpg': () => <Convert from="pdf" to="img" />,
  'pdf-to-png': () => <Convert from="pdf" to="png" />,
  'image-to-pdf': () => (
    <>
      <D k="img" c="l ph0 in" />
      <D k="img" c="l in" />
      <i className="ar in" />
      <D k="pdf" c="r lift">
        <i className="pic" />
        <i className="wp" />
      </D>
    </>
  ),
  'pdf-to-excel': () => <Convert from="pdf" to="xls" />,
  'excel-to-pdf': () => <Convert from="xls" to="pdf" />,
  'pdf-to-powerpoint': () => <Convert from="pdf" to="ppt" />,
  'powerpoint-to-pdf': () => <Convert from="ppt" to="pdf" />,
  'html-to-pdf': () => <Convert from="html" to="pdf" />,
  'pdf-to-text': () => <Convert from="pdf" to="txt" />,
  'pdf-to-csv': () => <Convert from="pdf" to="csv" />,
  'pdf-to-pdfa': () => (
    <Convert from="pdf" to="pdfa">
      <Icon name="verified" size={13} className="vf in" />
    </Convert>
  ),
  'extract-pdf-images': () => (
    <>
      <P c="c big in">
        <i className="pic p1" />
        <i className="pic p2" />
      </P>
      <D k="img" c="l fly in" />
      <D k="img" c="r fly in" />
    </>
  ),
  'read-pdf-aloud': () => (
    <>
      <P c="l in" />
      <B icon="volume_up" c="mid in" />
      <i className="wv r">
        <i />
        <i />
        <i />
        <i />
        <i />
      </i>
    </>
  ),
  'ocr-pdf': () => (
    <P c="c big scn in">
      <i className="sel" />
      <i className="sb" />
      <B icon="text_fields" c="tr2 in" />
    </P>
  ),
  'searchable-pdf': () => (
    <>
      <P c="c big in">
        <i className="mk wi" />
      </P>
      <i className="sp in">
        <Icon name="search" size={10} />
        <i className="wi" />
      </i>
      <B icon="search" c="mg in" />
    </>
  ),
  'scan-to-pdf': () => (
    <>
      <i className="sh l in">
        <i className="sht">
          <b />
          <b />
          <b />
          <b />
        </i>
      </i>
      <i className="ar in" />
      <D k="pdf" c="r lift">
        <i className="wp" />
      </D>
    </>
  ),

  // ---- Security
  'protect-pdf': () => (
    <>
      <P c="c big in">
        <i className="dim in" />
      </P>
      <B icon="lock" c="lk in" />
      <b className="pw in">••••</b>
    </>
  ),
  'unlock-pdf': () => (
    <>
      <P c="c big">
        <i className="dim out" />
      </P>
      <B icon="lock" c="lk cl out" />
      <B icon="lock_open" c="lk op in out" />
      <B icon="check" c="ok in" />
    </>
  ),
  'redact-pdf': () => (
    <P c="c big in">
      <i className="rb r1 wi" />
      <i className="rb r2 wi" />
      <i className="rb r3 wi" />
    </P>
  ),
  'remove-pdf-metadata': () => (
    <>
      <P c="c big in" />
      <B icon="person" c="mt m1 out" />
      <B icon="schedule" c="mt m2 out" />
      <B icon="photo_camera" c="mt m3 out" />
      <B icon="cleaning_services" c="br in" />
    </>
  ),
  'watermark-pdf': () => (
    <P c="c big in">
      <b className="wm in">NOVA</b>
    </P>
  ),
  'repair-pdf': () => (
    <>
      <i className="pg c big hf1 in" />
      <i className="pg c big hf2 in" />
      <B icon="build" c="tl in" />
      <B icon="check" c="ok in" />
    </>
  ),

  // ---- Sign & forms
  'sign-pdf': () => (
    <P c="c big in">
      <svg className="sg" viewBox="0 0 60 24" aria-hidden="true">
        <path pathLength={100} d="M2 17c5-13 10-15 9-3s7 6 10-4 5-4 4 3 6 8 9-1 3-5 5 1 5 6 10-2 3-4 8-3" />
      </svg>
      <i className="sl" />
    </P>
  ),
  'pdf-form-builder': () => (
    <>
      <P c="c big in" />
      <i className="fd d1 in">
        <Pointer />
      </i>
      <i className="fd d2 in" />
      <i className="fd d3 in" />
    </>
  ),

  // ---- Create
  'create-pdf': () => (
    <>
      <i className="pg tp sm s1 t1 in" />
      <i className="pg tp sm s3 t3 in" />
      <i className="pg tp sm s2 t2 in out">
        <b className="tg in">PDF</b>
      </i>
    </>
  ),
  'resume-builder': () => (
    <>
      <i className="pg rcv sm s2 in out">
        <b className="tg in">ATS 92</b>
      </i>
    </>
  ),
  'invoice-generator': () => (
    <>
      <i className="pg riv sm s2 in out">
        <b className="tg in">PDF</b>
      </i>
    </>
  ),
};

/** The stage of one tool tile; nothing for a slug without a scene. */
export function ToolDemo({ slug, name }: { slug: string; name: string }) {
  const scene = SCENES[slug];
  if (!scene) return null;
  return (
    <span className="td" data-s={slug} aria-hidden="true">
      <span className="sc">{scene()}</span>
      <span className="cp">{name}</span>
    </span>
  );
}

/** For tests: the slugs that have a scene. */
export const TOOL_DEMO_SLUGS = Object.keys(SCENES);
