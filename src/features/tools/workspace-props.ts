/** Serializable props every client tool workspace receives from the server page. */
export interface WorkspaceProps {
  slug: string;
  name: string;
  /** Dropzone `accept` attribute. */
  accept: string;
  multiple: boolean;
}
