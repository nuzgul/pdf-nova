/**
 * Shown instead of a tool's workspace while an admin has deactivated it (Admin → PDF Tools). No hooks, so the
 * server-rendered tool page and the client fallback in ToolWorkspace share it.
 */
export function ToolMaintenance({ title, note }: { title: string; note: string }) {
  return (
    <div className="mx-auto max-w-[1720px] px-4 py-6 sm:px-6">
      <div
        role="alert"
        data-testid="tool-maintenance"
        className="rounded-xl border border-hairline bg-surface-container-lowest p-6 shadow-sm"
      >
        <p className="text-title-md">{title}</p>
        {note && <p className="mt-2 text-body-md text-on-surface-variant">{note}</p>}
      </div>
    </div>
  );
}
