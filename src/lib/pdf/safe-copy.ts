/**
 * Copying pages into another document without the rest of the source (PDF-1, PDF-4).
 *
 * pdf-lib's copyPages copies everything a page refers to: a link to another page brings that whole page (its
 * content, images, annotations) along as an unseen object, and a resources dictionary several pages share brings
 * the forms and images of all of them. Here a copied page gets only the resources its content draws, and every
 * reference to something outside the copied pages (other pages and their annotations, the page tree, the catalog,
 * the structure tree) becomes null. Links to pages that are not copied are dropped; links between copied pages keep
 * working. Redaction then checks the saved file (keepsRemovedContent) and refuses it when anything only a removed
 * page had is still inside.
 */
import {
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFObjectCopier,
  PDFPage,
  PDFPageLeaf,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFString,
  PDFDocument,
  type PDFObject,
  type SaveOptions,
} from 'pdf-lib';
import { tokenizeContent, type Operand } from './content-stream';
import { streamBytes } from './pdf-fonts';

const N = (name: string) => PDFName.of(name);
const latin1 = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);

// ---------------------------------------------------------------------------
// Unreachable objects
// ---------------------------------------------------------------------------

/**
 * Delete the objects nothing reachable from the trailer refers to. pdf-lib writes every object it holds, so an
 * unlinked XMP packet, thumbnail or earlier revision would otherwise stay readable in the saved file.
 */
export function removeUnreachable(doc: PDFDocument): void {
  const { context } = doc;
  const live = new Set<PDFRef>();
  const { Root, Info, Encrypt } = context.trailerInfo;
  const stack: PDFObject[] = [Root, Info, Encrypt].filter((o): o is PDFObject => Boolean(o));
  while (stack.length) {
    const o = stack.pop()!;
    if (o instanceof PDFRef) {
      if (live.has(o)) continue;
      live.add(o);
      const value = context.lookup(o);
      if (value) stack.push(value);
    } else if (o instanceof PDFDict) for (const [, v] of o.entries()) stack.push(v);
    else if (o instanceof PDFArray) for (const v of o.asArray()) stack.push(v);
    else if (o instanceof PDFStream) stack.push(o.dict);
  }
  for (const [ref] of context.enumerateIndirectObjects()) if (!live.has(ref)) context.delete(ref);
}

/** Save without the objects nothing refers to any more (fonts and images are embedded first). */
export async function saveReachable(doc: PDFDocument, options?: SaveOptions): Promise<Uint8Array> {
  await doc.flush();
  removeUnreachable(doc);
  return doc.save(options);
}

// ---------------------------------------------------------------------------
// Resources a content stream uses
// ---------------------------------------------------------------------------

const CATEGORIES = ['Font', 'XObject', 'ExtGState', 'ColorSpace', 'Pattern', 'Shading', 'Properties'];
const nameCache = new WeakMap<PDFObject, Set<string> | null>();

/** Every name operand of a content stream (a superset of the resources it uses), or null when it cannot be read. */
function streamNames(stream: PDFObject): Set<string> | null {
  if (nameCache.has(stream)) return nameCache.get(stream)!;
  let names: Set<string> | null = null;
  const bytes = streamBytes(stream);
  if (bytes) {
    const { ops, truncated } = tokenizeContent(bytes);
    if (!truncated) {
      const found = new Set<string>();
      const add = (o: Operand): void => {
        if (Array.isArray(o)) o.forEach(add);
        else if (o && typeof o === 'object') {
          if (o.type === 'name') found.add(o.name);
          else if (o.type === 'dict') o.entries.forEach(add);
        }
      };
      for (const op of ops) op.args.forEach(add);
      names = found;
    }
  }
  nameCache.set(stream, names);
  return names;
}

/** The streams that draw with an owner's /Resources: a page's content, a form or pattern, a Type3 font's glyphs. */
function drawing(owner: PDFDict | PDFStream): PDFObject[] {
  if (owner instanceof PDFStream) return [owner];
  const procs = owner.lookup(N('CharProcs'));
  const contents = owner.lookup(N('Contents'));
  const list =
    procs instanceof PDFDict
      ? procs.values()
      : contents instanceof PDFArray
        ? contents.asArray()
        : contents
          ? [contents]
          : [];
  return list
    .map((p) => owner.context.lookup(p))
    .filter((p): p is PDFObject => p !== undefined && p !== PDFNull);
}

/**
 * Names used by these streams, including those of forms, tiling patterns and Type3 fonts they draw that have no
 * resources of their own (those draw with `resources`). Null when a stream cannot be read.
 */
function usedNames(resources: PDFDict, streams: PDFObject[]): Set<string> | null {
  const names = new Set<string>();
  const add = (list: PDFObject[]) => {
    for (const s of list) {
      const found = streamNames(s);
      if (!found) return false;
      found.forEach((n) => names.add(n));
    }
    return true;
  };
  if (!add(streams)) return null;
  const done = new Set<PDFObject>();
  for (let grew = true; grew;) {
    grew = false;
    for (const category of ['XObject', 'Pattern', 'Font']) {
      const dict = resources.lookup(N(category));
      if (!(dict instanceof PDFDict)) continue;
      for (const [key, value] of dict.entries()) {
        const obj = resources.context.lookup(value);
        if (!obj || done.has(obj) || !names.has(key.decodeText())) continue;
        done.add(obj);
        const own = obj instanceof PDFStream ? obj.dict : obj instanceof PDFDict ? obj : undefined;
        if (!own || own.has(N('Resources'))) continue;
        const draws =
          (obj instanceof PDFStream &&
            (own.get(N('Subtype')) === N('Form') || own.get(N('PatternType')) !== undefined)) ||
          own.get(N('Subtype')) === N('Type3');
        if (!draws) continue;
        const before = names.size;
        if (!add(drawing(obj as PDFDict | PDFStream))) return null;
        grew ||= names.size > before;
      }
    }
  }
  return names;
}

/** A copy of a resources dictionary with only the entries `names` uses (and the implicit default colour spaces). */
function pruned(resources: PDFDict, names: ReadonlySet<string>): PDFDict {
  const { context } = resources;
  const out = context.obj({}) as PDFDict;
  for (const [key, value] of resources.entries()) {
    const category = key.decodeText();
    if (category === 'ProcSet') out.set(key, value);
    const dict = context.lookup(value);
    if (!CATEGORIES.includes(category) || !(dict instanceof PDFDict)) continue;
    const kept = context.obj({}) as PDFDict;
    for (const [k, v] of dict.entries()) {
      const name = k.decodeText();
      if (names.has(name) || (category === 'ColorSpace' && name.startsWith('Default'))) kept.set(k, v);
    }
    out.set(key, kept);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Pages and their annotations, prepared for copying
// ---------------------------------------------------------------------------

const structuralCache = new WeakMap<PDFDocument, Set<PDFRef>>();

/**
 * Objects a copied page must never bring along: pages, the page tree, the catalog and document-level trees. Cached
 * per source (splitting into many parts copies from the same, unchanged document).
 */
function structuralRefs(src: PDFDocument): Set<PDFRef> {
  const cached = structuralCache.get(src);
  if (cached) return cached;
  const stops = new Set<PDFRef>(src.getPages().map((p) => p.ref));
  const { Root, Info } = src.context.trailerInfo;
  for (const ref of [Root, Info]) if (ref instanceof PDFRef) stops.add(ref);
  for (const key of ['Pages', 'AcroForm', 'StructTreeRoot', 'Outlines', 'Names', 'Dests', 'Threads']) {
    const ref = src.catalog.get(N(key));
    if (ref instanceof PDFRef) stops.add(ref);
  }
  const types = new Set(
    ['Page', 'Pages', 'Catalog', 'StructTreeRoot', 'StructElem', 'Thread', 'Bead'].map(N),
  );
  for (const [ref, obj] of src.context.enumerateIndirectObjects()) {
    const type = obj instanceof PDFDict ? obj.get(N('Type')) : undefined;
    if (type instanceof PDFName && types.has(type)) stops.add(ref);
  }
  structuralCache.set(src, stops);
  return stops;
}

const annotRefs = (page: PDFPage): PDFRef[] => {
  const list = page.node.lookup(N('Annots'));
  return list instanceof PDFArray ? list.asArray().filter((a): a is PDFRef => a instanceof PDFRef) : [];
};

/** Field entries a widget takes from its field chain once its /Parent is gone. */
const FIELD_KEYS = ['FT', 'Ff', 'V', 'DV', 'DA', 'Q', 'DS', 'RV', 'Opt', 'TI', 'I', 'MaxLen', 'TU', 'TM'];

/** Make a widget a field of its own: its field chain (and through it, other pages' widgets) is not copied. */
function detachWidget(widget: PDFDict) {
  const text = (o: PDFObject | undefined) =>
    o instanceof PDFString || o instanceof PDFHexString ? o.decodeText() : undefined;
  const names = [text(widget.lookup(N('T')))].filter((t): t is string => t !== undefined);
  let parent = widget.lookup(N('Parent'));
  for (let depth = 0; parent instanceof PDFDict && depth < 32; depth++) {
    for (const key of FIELD_KEYS) {
      const value = parent.get(N(key));
      if (value !== undefined && !widget.has(N(key))) widget.set(N(key), value);
    }
    const t = text(parent.lookup(N('T')));
    if (t !== undefined) names.unshift(t);
    parent = parent.lookup(N('Parent'));
  }
  if (names.length) widget.set(N('T'), PDFHexString.fromText(names.join('.')));
  widget.delete(N('Parent'));
}

/** Whether a destination points at a page that is not in the output. */
function pointsOutside(dest: PDFObject | undefined, linked: (ref: PDFRef) => boolean): boolean {
  const target = dest instanceof PDFArray ? dest.get(0) : undefined;
  return target instanceof PDFRef && !linked(target);
}

/** A copy-safe clone of an annotation of `page`, or null for a link to a page that is not in the output. */
function sanitizeAnnot(annot: PDFDict, page: PDFRef, linked: (ref: PDFRef) => boolean): PDFDict | null {
  const a = annot.clone();
  const link = a.get(N('Subtype')) === N('Link');
  if (a.has(N('P'))) a.set(N('P'), page);
  if (a.get(N('Subtype')) === N('Widget') && a.has(N('Parent'))) detachWidget(a);
  if (pointsOutside(a.lookup(N('Dest')), linked)) {
    if (link) return null;
    a.delete(N('Dest'));
  }
  const action = a.lookup(N('A'));
  if (action instanceof PDFDict && action.get(N('S')) === N('GoTo')) {
    if (pointsOutside(action.lookup(N('D')), linked)) {
      if (link) return null;
      a.delete(N('A'));
    }
  }
  return a;
}

interface Prepared {
  /** A clone of the page node (still in the source): pruned /Resources, /Annots of the kept annotations. */
  page: PDFPageLeaf;
  /** Copy-safe clones of its annotations, with the reference the page lists them by (null when direct). */
  annots: { ref: PDFRef | null; dict: PDFDict }[];
  /** Annotations left out (links to pages not in the output). */
  dropped: PDFRef[];
}

function prepare(page: PDFPage, linked: (ref: PDFRef) => boolean): Prepared {
  const node = page.node;
  const clone = node.clone();
  clone.delete(N('B')); // article beads lead to the document's threads
  const resources = node.Resources();
  if (resources) {
    const names = usedNames(resources, drawing(node));
    // Unreadable content keeps all its resources (redaction's check then refuses anything secret among them).
    clone.set(N('Resources'), names ? pruned(resources, names) : resources);
  }
  const annots: Prepared['annots'] = [];
  const dropped: PDFRef[] = [];
  const list = node.lookup(N('Annots'));
  for (const item of list instanceof PDFArray ? list.asArray() : []) {
    const dict = node.context.lookup(item);
    if (!(dict instanceof PDFDict)) continue;
    const safe = sanitizeAnnot(dict, page.ref, linked);
    if (safe) annots.push({ ref: item instanceof PDFRef ? item : null, dict: safe });
    else if (item instanceof PDFRef) dropped.push(item);
  }
  if (annots.length) clone.set(N('Annots'), node.context.obj(annots.map((a) => a.ref ?? a.dict)));
  else clone.delete(N('Annots'));
  return { page: clone, annots, dropped };
}

/** One copier pass: `indices` are distinct; `known` maps source pages already in `out` to their copies there. */
function copyBatch(
  out: PDFDocument,
  src: PDFDocument,
  indices: number[],
  stops: ReadonlySet<PDFRef>,
  known: ReadonlyMap<PDFRef, PDFRef>,
): PDFPage[] {
  const pages = src.getPages();
  const keep = new Set(indices.map((i) => pages[i].ref));
  const linked = (ref: PDFRef) => keep.has(ref) || known.has(ref);
  const copier = PDFObjectCopier.for(src.context, out.context);
  // pdf-lib's copier keeps a map of what it already copied; seeding it decides where references lead.
  const seen = (copier as unknown as { traversedObjects?: unknown }).traversedObjects;
  if (!(seen instanceof Map)) throw new Error('Unsupported pdf-lib version (page copier).');
  const map = seen as Map<PDFObject, PDFObject>;
  for (const ref of stops) map.set(ref, known.get(ref) ?? PDFNull);
  for (const page of pages) if (!keep.has(page.ref)) for (const ref of annotRefs(page)) map.set(ref, PDFNull);
  const prepared = indices.map((i) => prepare(pages[i], linked));
  const refs = indices.map((i) => {
    const ref = out.context.nextRef();
    map.set(pages[i].ref, ref);
    return ref;
  });
  for (const p of prepared) for (const ref of p.dropped) map.set(ref, PDFNull);
  // Annotations get their places first, so links between them (popups, replies) land on the safe copies.
  for (const p of prepared) for (const a of p.annots) if (a.ref) map.set(a.ref, out.context.nextRef());
  for (const p of prepared)
    for (const a of p.annots) if (a.ref) out.context.assign(map.get(a.ref) as PDFRef, copier.copy(a.dict));
  return prepared.map((p, k) => {
    const node = copier.copy(p.page) as PDFPageLeaf;
    out.context.assign(refs[k], node);
    return PDFPage.of(node, refs[k], out);
  });
}

/**
 * Copy pages of `src` into `out` (not yet added to its page list), in the order of `indices`; a page listed twice
 * gets two copies. `known` maps source pages that already have a page in `out` (a redacted page's image) to it, so
 * links to them keep working.
 */
export function copyPagesSafely(
  out: PDFDocument,
  src: PDFDocument,
  indices: number[],
  known: ReadonlyMap<PDFRef, PDFRef> = new Map(),
): PDFPage[] {
  const stops = structuralRefs(src);
  const unique = [...new Set(indices)];
  const copies = copyBatch(out, src, unique, stops, known);
  const first = new Map(unique.map((i, k) => [i, copies[k]]));
  const placed = new Map(known);
  for (const [i, page] of first) placed.set(src.getPage(i).ref, page.ref);
  return indices.map((i) => {
    const page = first.get(i);
    if (!page) return copyBatch(out, src, [i], stops, placed)[0];
    first.delete(i); // later occurrences get their own copy
    return page;
  });
}

// ---------------------------------------------------------------------------
// Redaction's check of the saved file
// ---------------------------------------------------------------------------

interface Reached {
  streams: Set<PDFRawStream>;
  strings: Set<string>;
}

/** Streams and strings reachable from `roots`; `follow` resolves a reference (undefined: do not go there). */
function reach(roots: PDFObject[], follow: (ref: PDFRef) => PDFObject | undefined, prune: boolean): Reached {
  const found: Reached = { streams: new Set(), strings: new Set() };
  const seen = new Set<PDFObject>();
  const stack = [...roots];
  while (stack.length) {
    let o: PDFObject | undefined = stack.pop();
    if (o instanceof PDFRef) o = follow(o);
    if (!o || seen.has(o)) continue;
    seen.add(o);
    if (o instanceof PDFString || o instanceof PDFHexString) {
      const bytes = o.asBytes();
      if (bytes.length) found.strings.add(latin1(bytes));
      continue;
    }
    if (o instanceof PDFArray) {
      for (const v of o.asArray()) stack.push(v);
      continue;
    }
    const owner = o instanceof PDFStream || o instanceof PDFDict ? o : undefined;
    if (!owner) continue;
    if (owner instanceof PDFRawStream) found.streams.add(owner);
    const dict = owner instanceof PDFStream ? owner.dict : owner;
    for (const [key, value] of dict.entries()) {
      if (prune && key === N('Resources')) {
        // Only what the owner draws counts as used: a shared dictionary also lists other pages' forms and images.
        const resources = dict.context.lookup(value);
        const names = resources instanceof PDFDict ? usedNames(resources, drawing(owner)) : null;
        if (resources instanceof PDFDict && names) stack.push(pruned(resources, names));
      } else stack.push(value);
    }
  }
  return found;
}

/** Strings held directly by an object (references are not followed). */
function directStrings(o: PDFObject, into: (s: string) => void): void {
  if (o instanceof PDFString || o instanceof PDFHexString) into(latin1(o.asBytes()));
  else if (o instanceof PDFArray) for (const v of o.asArray()) directStrings(v, into);
  else if (o instanceof PDFDict) for (const [, v] of o.entries()) directStrings(v, into);
  else if (o instanceof PDFStream) directStrings(o.dict, into);
}

const sameBytes = (a: Uint8Array, b: Uint8Array) => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
};

/**
 * Whether `output` (built with copyPagesSafely from the pages `kept` of `src` and `known`, the others removed) still
 * holds a stream (content, form, image, appearance) or a string (comment, field value) that only removed pages had:
 * reachable from a removed page and not used by a kept one. Fails closed: content of a kept page that cannot be read
 * counts as using nothing.
 */
export async function keepsRemovedContent(
  src: PDFDocument,
  kept: number[],
  output: Uint8Array,
  known: ReadonlyMap<PDFRef, PDFRef> = new Map(),
): Promise<boolean> {
  const { context } = src;
  const stops = structuralRefs(src);
  const pages = src.getPages();
  const keep = new Set(kept.map((i) => pages[i].ref));
  const removed = pages.filter((p) => !keep.has(p.ref));
  const secret = reach(
    removed.map((p) => p.node),
    (ref) => (stops.has(ref) ? undefined : context.lookup(ref)),
    false,
  );

  // What the kept pages use, as they are copied: safe annotation clones, nothing of other pages' annotations.
  const blocked = new Set(stops);
  for (const p of removed) for (const ref of annotRefs(p)) blocked.add(ref);
  const safe = new Map<PDFRef, PDFDict>();
  const roots: PDFObject[] = [];
  for (const i of new Set(kept)) {
    const p = prepare(pages[i], (ref) => keep.has(ref) || known.has(ref));
    p.dropped.forEach((ref) => blocked.add(ref));
    for (const a of p.annots) if (a.ref) safe.set(a.ref, a.dict);
    roots.push(p.page);
  }
  const needed = reach(
    roots,
    (ref) => safe.get(ref) ?? (blocked.has(ref) ? undefined : context.lookup(ref)),
    true,
  );

  const bySize = (streams: Iterable<PDFRawStream>) => {
    const map = new Map<number, Uint8Array[]>();
    for (const s of streams) {
      if (!map.has(s.contents.length)) map.set(s.contents.length, []);
      map.get(s.contents.length)!.push(s.contents);
    }
    return map;
  };
  const used = bySize(needed.streams);
  const secretBySize = bySize(
    [...secret.streams].filter(
      (s) =>
        s.contents.length > 0 &&
        !needed.streams.has(s) &&
        !used.get(s.contents.length)?.some((b) => sameBytes(b, s.contents)),
    ),
  );
  const secretStrings = new Set([...secret.strings].filter((s) => !needed.strings.has(s)));

  const result = await PDFDocument.load(output, { updateMetadata: false });
  const info = result.context.trailerInfo.Info;
  let leak = false;
  for (const [ref, obj] of result.context.enumerateIndirectObjects()) {
    if (ref === info) continue; // title and author are the user's choice (removeMetadata)
    if (
      obj instanceof PDFRawStream &&
      secretBySize.get(obj.contents.length)?.some((b) => sameBytes(b, obj.contents))
    )
      return true;
    directStrings(obj, (s) => {
      if (secretStrings.has(s)) leak = true;
    });
    if (leak) return true;
  }
  return false;
}
