import type { UploadKind } from '@/services/api/upload';

/** Output formats the conversion layer can produce. */
export type ConversionTarget = 'pdf' | 'pdfa' | 'docx' | 'xlsx' | 'pptx';

export interface ConversionInput {
  bytes: Uint8Array;
  /** Sanitised file name including extension (providers use it to detect the input format). */
  name: string;
  kind: UploadKind;
  target: ConversionTarget;
}

export interface ConversionResult {
  bytes: Uint8Array;
  contentType: string;
  extension: string;
}

/**
 * A document conversion backend. Implementations must not persist inputs
 * beyond the request, and must not log file names or content.
 */
export interface ConversionProvider {
  readonly id: 'gotenberg' | 'cloudconvert' | 'libreoffice';
  supports(kind: UploadKind, target: ConversionTarget): boolean;
  convert(input: ConversionInput, signal?: AbortSignal): Promise<ConversionResult>;
}

export const TARGET_TYPES: Record<ConversionTarget, { contentType: string; extension: string }> = {
  pdf: { contentType: 'application/pdf', extension: 'pdf' },
  pdfa: { contentType: 'application/pdf', extension: 'pdf' },
  docx: {
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: 'docx',
  },
  xlsx: {
    contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: 'xlsx',
  },
  pptx: {
    contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extension: 'pptx',
  },
};
