'use client';

import { useEffect, useMemo } from 'react';
import {
  BASELINE,
  inkPath,
  lineLayout,
  LINE_HEIGHT,
  paragraphEnds,
  TEXT_PADDING,
  wrapText,
  type EditorObject,
  type TextObject,
} from '@/lib/pdf/editor-model';
import { rtlLine } from '@/lib/pdf/bidi';
import { cutCorners, type CutBox, type LocalLayout } from '@/lib/pdf/local-edit';
import {
  fittedText,
  localCharCss,
  localCharPaint,
  localLayoutOf,
  paintAttrs,
  slantAt,
  textCss,
  textMeasure,
  textPaint,
  textPieces,
} from './fonts';

function ImageFill({ bytes, mime, w, h }: { bytes: Uint8Array; mime: string; w: number; h: number }) {
  const url = useMemo(
    () => URL.createObjectURL(new Blob([bytes as BlobPart], { type: mime })),
    [bytes, mime],
  );
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <image href={url} x={0} y={0} width={w} height={h} preserveAspectRatio="none" />;
}

/** The rewritten part of one changed line, glyph by glyph where the export writes it, each in its own font. */
function LocalLine({
  o,
  line,
  from,
  to,
}: {
  o: TextObject;
  line: LocalLayout['lines'][number];
  from: number;
  to: number;
}) {
  // Neighbouring characters drawn in the same font, paint and rise share a tspan.
  type Piece = { start: number; end: number; css: ReturnType<typeof localCharCss>; key: string };
  const pieces: (Piece & ReturnType<typeof localCharPaint>)[] = [];
  for (let k = from; k < to; k++) {
    const css = localCharCss(o, line, k);
    const { paint, rise } = localCharPaint(o, line, k);
    const key = `${css.fontFamily}|${css.fontSize}|${css.fontWeight}|${css.fontStyle}|${JSON.stringify(paint)}|${rise}`;
    const last = pieces.at(-1);
    if (last?.key === key) last.end = k + 1;
    else pieces.push({ start: k, end: k + 1, css, key, paint, rise });
  }
  return (
    <text xmlSpace="preserve" transform={slantAt(o, line.baseline - o.y)}>
      {pieces.map((p) => (
        <tspan
          key={p.start}
          x={line.xs
            .slice(p.start, p.end)
            .map((x) => x - o.x)
            .join(' ')}
          y={line.baseline - o.y - p.rise}
          fontFamily={p.css.fontFamily}
          fontSize={p.css.fontSize}
          fontWeight={p.css.fontWeight}
          fontStyle={p.css.fontStyle}
          {...paintAttrs(p.paint)}
        >
          {line.text.slice(p.start, p.end)}
        </tspan>
      ))}
    </text>
  );
}

/**
 * A text edited inside its original lines, as the export writes it (local-edit.ts): only the rewritten part of each
 * changed line; everything else is the page's own glyphs (its cover is cut to the same spans).
 */
function LocalLines({ o, layout }: { o: TextObject; layout: LocalLayout }) {
  if (!layout.edits.length) return null;
  const { fontFamily, fontWeight, fontStyle, fontSynthesis } = textCss(o);
  return (
    <g
      {...paintAttrs(textPaint(o))}
      fontFamily={fontFamily}
      fontSize={o.size}
      fontWeight={fontWeight}
      fontStyle={fontStyle}
      style={fontSynthesis ? { fontSynthesis } : undefined}
    >
      {layout.edits.map((e) => (
        <LocalLine
          key={e.line}
          o={o}
          line={layout.lines[e.line]}
          from={e.start}
          to={e.from + e.added + e.to - e.replaced}
        />
      ))}
    </g>
  );
}

function TextLines({ o: set }: { o: TextObject }) {
  const local = localLayoutOf(set);
  if (local) return <LocalLines o={set} layout={local} />;
  // Drawn at the size (and scale) its overflow mode fits it to, exactly as the export writes it.
  const o = fittedText(set);
  const measure = textMeasure(o);
  const lines = wrapText(o.text, o.w, o.size, measure);
  const inner = o.w - TEXT_PADDING * 2;
  const ends = o.align === 'justify' ? paragraphEnds(o.text, o.w, o.size, measure) : [];
  const { fontFamily, fontWeight, fontStyle, fontSynthesis } = textCss(o);
  const scale = (o.hScale ?? 100) / 100;
  return (
    <g
      {...paintAttrs(textPaint(o))}
      fontFamily={fontFamily}
      fontSize={o.size}
      fontWeight={fontWeight}
      fontStyle={fontStyle}
      style={fontSynthesis ? { fontSynthesis } : undefined}
    >
      {lines.map((line, i) => {
        if (!line) return null;
        const natural = measure(line, o.size);
        const { dx, gap } = lineLayout(o.align, inner, natural, line, ends[i] ?? true);
        const width = gap ? inner : natural;
        const x = TEXT_PADDING + dx;
        // A right-to-left line is laid out from its first letter's direction, like the PDF writer (bidi.ts);
        // its end is then its left edge.
        const rtl = rtlLine(line);
        const y = TEXT_PADDING + i * o.size * (o.lineHeight ?? LINE_HEIGHT) + o.size * BASELINE;
        return (
          <g key={i}>
            {/* textLength pins the rendered width to the PDF font metrics, so preview = export. */}
            <text
              x={x}
              y={y}
              transform={slantAt(o, y)}
              direction={rtl ? 'rtl' : undefined}
              textAnchor={rtl ? 'end' : undefined}
              letterSpacing={o.letterSpacing ?? 0}
              wordSpacing={(o.wordSpacing ?? 0) + gap / scale || undefined}
              textLength={width}
              lengthAdjust="spacingAndGlyphs"
              xmlSpace="preserve"
            >
              {/* A mixed text shows each piece in its own font: the PDF's glyphs, and the stand-in face. */}
              {textPieces(o, line)?.map((p, j) => (
                <tspan key={j} fontFamily={p.fontFamily}>
                  {p.text}
                </tspan>
              )) ?? line}
            </text>
            {o.underline && (
              <line
                x1={x}
                x2={x + width}
                y1={y + o.size * 0.12}
                y2={y + o.size * 0.12}
                stroke={o.color}
                strokeWidth={Math.max(0.5, o.size * 0.06)}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/**
 * Draws one editor object in page points (the parent <svg> viewBox is the
 * page), mirroring what applyEdits() writes into the PDF.
 */
export function ObjectShape({
  o,
  hideText = false,
  cut,
}: {
  o: EditorObject;
  hideText?: boolean;
  /** A whiteout covering a locally edited paragraph: the spans it really hides (local-edit.ts cutBoxes). */
  cut?: CutBox[];
}) {
  switch (o.type) {
    case 'line': {
      const angle = Math.atan2(o.y2 - o.y1, o.x2 - o.x1);
      const len = Math.max(8, o.strokeWidth * 4);
      const heads = o.arrow
        ? [-1, 1].map((side) => {
            const a = angle + Math.PI + side * (Math.PI / 7);
            return { x: o.x2 + len * Math.cos(a), y: o.y2 + len * Math.sin(a) };
          })
        : [];
      return (
        <g
          opacity={o.opacity ?? 1}
          stroke={o.stroke}
          strokeWidth={o.strokeWidth}
          strokeLinecap="round"
          fill="none"
        >
          <line x1={o.x1} y1={o.y1} x2={o.x2} y2={o.y2} />
          {heads.map((p, i) => (
            <line key={i} x1={o.x2} y1={o.y2} x2={p.x} y2={p.y} />
          ))}
        </g>
      );
    }
    case 'ink':
      return (
        <path
          d={inkPath(o.strokes)}
          opacity={o.opacity ?? 1}
          stroke={o.stroke}
          strokeWidth={o.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      );
    case 'note':
      return (
        <g transform={`translate(${o.x} ${o.y})`}>
          <rect width={20} height={20} rx={3} fill={o.color} stroke="#00000033" />
          <path d="M5 6h10M5 10h10M5 14h6" stroke="#1f2937" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      );
    default:
      break;
  }

  const { x, y, w, h } = o;
  const rotate = o.rotation ? `rotate(${o.rotation} ${x + w / 2} ${y + h / 2})` : undefined;
  let body: React.ReactNode = null;
  switch (o.type) {
    case 'text':
      body = hideText ? null : <TextLines o={o} />;
      break;
    case 'image':
      body = <ImageFill bytes={o.bytes} mime={o.mime} w={w} h={h} />;
      break;
    case 'rect':
    case 'ellipse': {
      const common = {
        fill: o.fill ?? 'none',
        fillOpacity: o.opacity,
        stroke: o.stroke ?? 'none',
        strokeOpacity: o.opacity,
        strokeWidth: o.stroke ? o.strokeWidth : 0,
      };
      body =
        o.type === 'rect' ? (
          <rect width={w} height={h} {...common} />
        ) : (
          <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} {...common} />
        );
      break;
    }
    case 'whiteout':
      body = cut ? (
        cut.map((b, i) =>
          b.skew ? (
            <polygon
              key={i}
              points={cutCorners(b)
                .map(([px, py]) => `${px - x},${py - y}`)
                .join(' ')}
              fill={o.color}
            />
          ) : (
            <rect key={i} x={b.x - x} y={b.y - y} width={b.w} height={b.h} fill={o.color} />
          ),
        )
      ) : (
        <rect width={w} height={h} fill={o.color} />
      );
      break;
    case 'highlight':
      body = (
        <rect
          width={w}
          height={h}
          fill={o.color}
          fillOpacity={o.opacity ?? 0.4}
          style={{ mixBlendMode: 'multiply' }}
        />
      );
      break;
    case 'link':
      body = (
        <rect
          width={w}
          height={h}
          fill="#3b82f6"
          fillOpacity={0.12}
          stroke="#2563eb"
          strokeDasharray="4 3"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      );
      break;
  }
  return (
    <g transform={rotate} opacity={o.type === 'text' || o.type === 'image' ? (o.opacity ?? 1) : undefined}>
      <g transform={`translate(${x} ${y})`}>{body}</g>
    </g>
  );
}
