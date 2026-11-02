# PDF editor — production hardening (2026-11-02)

Owner report (P0, https://pdf-nova.com/edit-pdf): Edit Text switched to Select & Move; edited text could not be
edited again; opening text without changing it already changed the document; every "Save & Download" downloaded
another copy.

## Root causes (reproduced in a production build)

| Symptom                                           | Cause                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edit Text → Select & Move                         | `onPickRun` (click on page text) ended with `setTool('select')`; the global Escape handler also set Select & Move.                                                                                                                                                                                 |
| Edited text not editable again                    | Once opened, a paragraph is an editor object (text box + cover) and its page run is hidden. A press on any object always started a _move_ (`onObjectDown`); re-editing relied on `onDoubleClick`, which never fires because the surface captures the pointer. Only Enter on a selected box worked. |
| Opening text without changes changed the document | Opening inserted the cover + text box as a recorded history step (`insert`), so the document was "dirty", undo had a step, and Save exported the paragraph rewritten.                                                                                                                              |
| Duplicate downloads                               | One button did both: every press exported and downloaded a new file. There was no saved state apart from a download.                                                                                                                                                                               |

## Edit Text behaviour now

- Tool and editing are separate states: `tool` (toolbar) and `editingId` (the text box being typed in). Ending an
  edit (`finishEditing`) never changes the tool. Escape ends the typing and leaves Edit Text selected (it still
  ends drawing tools).
- Edit Text: a click on page text opens it; a click on an edited text box opens it again (any number of times);
  a drag moves either. Select & Move: a drag moves, a double press opens (`lastObjectPress`, like page runs).
- Opening a paragraph is a **preview** (`history.preview`), not an edit (`opened` in EditorWorkspace):
  - typing stays in the preview and is recorded as one step when the typing ends (`history.commit`);
  - unchanged, it is put back when the work moves elsewhere (click on the page, another text, another tool or
    page: `dropOpened`): no undo step, not dirty, nothing exported;
  - Escape or focus moving to the Inspector keeps it selected (`finishEditing(keep)`), still not a change; the first
    Inspector change records the opening as its own step, so undo returns to the unchanged paragraph;
  - dirty, Save and the export use `current` (objects without an unchanged opened paragraph); dirty compares by
    content (`sameValue`), so undoing back to the saved state is not dirty.

## Save / Download

| Action                          | What happens                                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Save**                        | Exports the edits into a new revision kept on this device (document session, IndexedDB `committedDocument`), clears "Unsaved changes", no download. Disabled when there is nothing new. The editor stays open with every object editable (the working document is still the source PDF + objects; the revision is a snapshot). |
| **Download PDF**                | Downloads the saved revision; with unsaved changes it saves first. Pressed again with nothing new: "Already downloaded — no new changes." with **Download again**.                                                                                                                                                             |
| Status line                     | "Unsaved changes" / "All changes saved on this device" / "Saved and downloaded".                                                                                                                                                                                                                                               |
| Leaving the editor with changes | Save & Continue still downloads (the next tool opens empty, owner rule 2026-10-16); the tab-close warning only shows with unsaved changes.                                                                                                                                                                                     |

States: source PDF (`file.file`), working objects (`objects`, undo history), saved revision (`savedObjects` +
session `revision`), downloaded revision (`downloaded`), dirty (`!sameValue(current, savedObjects)`).

Not done, on purpose: **Save As / File System Access API** (Chromium only, needs a picker and permission per file;
browsers cannot update a file already in Downloads). Download names stay `<name>_edited.pdf`.

## Local recovery (drafts)

- `document-session.ts` `DocumentDraft`: the editor's objects and the last-saved objects ('draft', written 0.6 s after
  each change) and the file they were made on ('draft-base', written once; just a reference when it is the
  original upload). Same IndexedDB database and 24 h lifetime as the document session; dropped on Close Document,
  when another document opens or another tool takes the session.
- After a reload the editor reopens the draft's file with its objects (`useWorkFiles` → `getDraft()`); status
  and dirty state come back. Storage errors show the existing "storage full" guard. Nothing is uploaded.
- Limits: undo history is not kept across a reload; a restored paragraph's preview face is pdf.js's font id of the
  previous load, so it may show in its stand-in face until the page's text is read again (the export is unaffected).

## Font / style preservation

Unchanged from the fidelity work earlier today (docs/PDF_TEXT_EDITING_FIDELITY_REPORT.md): original glyphs via a
Unicode face built from pdf.js's program, each letter in the first PDF font of its line that has it, original
tracking kept, Tw ignored for 2-byte fonts.

## Tests

- New `tests/e2e/editor-lifecycle.spec.ts` (production build, Chromium): A+B tool stays Edit Text through ten edits
  of the same text and another paragraph; C open/leave unchanged ×3 = no object, no undo step, not dirty, Save
  disabled; D+E+F Save never downloads, Download once, "Already downloaded" + Download again, edit after download;
  H undo/redo keeps the text editable; I unsaved work survives a reload, saved state survives a reload, export
  contains it; J three pages edited and exported once each.
- Updated: every "Save & Download" → "Download PDF"; editor-exact-font (unchanged paragraph stays selected after
  Escape); editor-controls unchanged (Inspector after Escape, undo per change).
- G (formatting) is covered by editor-facture.spec.ts and exact-export tests.

## Known limitations

- Save As to a chosen file (File System Access API) is not implemented.
- Drafts keep objects, not the undo history.
- Scanned/raster text is still not editable as text (separate feature).
- Firefox/Safari were not run (Playwright projects are Chromium desktop + Pixel 7).
