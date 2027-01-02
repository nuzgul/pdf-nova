'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { WorkspaceSkeleton } from '@/features/tools/components/WorkspaceSkeleton';
import { useI18n } from '@/i18n/client';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { getActiveDocumentFor, restoreDocumentSession } from '@/lib/files/document-session';
import { handOffFiles, hasHandedOffFiles } from '@/lib/files/handoff';

const loadEditor = () => import('./EditorWorkspace');
const EditorWorkspace = dynamic(loadEditor, { loading: () => <WorkspaceSkeleton />, ssr: false });

/**
 * The editor's empty state without the editor. The editing surface, pdf-lib and fontkit (about 0.5 MB
 * compressed) load only once there is a document: a picked file, one handed off from another page, or the
 * active document session. A picked file reaches the editor through the same hand-off the homepage uses,
 * and pointing at the drop area starts the download early. Same markup as EditorWorkspace's empty state.
 */
export default function EditorEntry(props: WorkspaceProps) {
  // The shared label: the editor's own strings load with the editor, not with this empty state.
  const { m } = useI18n();
  const [state, setState] = useState<'checking' | 'empty' | 'editor'>('checking');

  useEffect(() => {
    let cancelled = false;
    void restoreDocumentSession().then(() => {
      if (!cancelled)
        setState(hasHandedOffFiles(props.slug) || getActiveDocumentFor(props.slug) ? 'editor' : 'empty');
    });
    return () => {
      cancelled = true;
    };
  }, [props.slug]);

  if (state === 'editor') return <EditorWorkspace {...props} />;
  if (state === 'checking') return <WorkspaceSkeleton />;
  return (
    <div
      className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6"
      onPointerEnter={() => void loadEditor()}
      onFocus={() => void loadEditor()}
    >
      <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <AddFilesZone
          variant="hero"
          accept={props.accept}
          multiple={false}
          label={/image/.test(props.accept) ? m.ui.quickStart.choosePdfOrImage : m.ui.quickStart.choosePdf}
          onFiles={(files) => {
            if (!files?.length) return;
            handOffFiles(props.slug, Array.from(files));
            setState('editor');
          }}
        />
      </div>
    </div>
  );
}
