import en from '@/i18n/messages/en/workspaces/editor';

/** The editor's strings (`useWorkspaceMessages('editor', en)`). */
export type EditorMessages = typeof en;

/**
 * Text kept in objects and errors as the English sentence it was created with (a removal reason, a style
 * warning, an Error message): the same sentence in the page language. Several sentences joined with spaces
 * are each translated; text without a known sentence is returned unchanged. `english` and `t` have the same
 * keys: `en.kept` and `t.kept`.
 */
function sentences<T extends Record<string, string>>(text: string, english: T, t: T): string {
  let out = text;
  for (const key of Object.keys(english)) {
    if (out.includes(english[key])) out = out.replace(english[key], t[key]);
  }
  return out;
}

/** Why an original text stays in the file under a cover (remove-text.ts `KEPT`), in the page language. */
export const keptReason = (reason: string, t: EditorMessages['kept']) => sentences(reason, en.kept, t);

/** Why an image of the page was not changed in the page content (page-images.ts), in the page language. */
export const keptPictureReason = (reason: string, t: Pick<EditorMessages, 'kept' | 'keptPictures'>) =>
  sentences(keptReason(reason, t.kept), en.keptPictures, t.keptPictures);

/** Warnings about the style of replaced text (text-runs.ts, lift.ts). */
export const styleWarningText = (text: string, t: EditorMessages['styleWarnings']) =>
  sentences(text, en.styleWarnings, t);

/** Font errors (font-library.ts, font-picker.ts, the font worker, font-validation.ts). */
export const fontErrorText = (message: string, t: EditorMessages['fontErrors']) =>
  sentences(message, en.fontErrors, t);
