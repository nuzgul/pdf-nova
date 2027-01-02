import 'server-only';
import { readLimitedBytes } from '@/services/api/body';
import { ApiError, providerTimedOut } from '@/services/api/errors';
import type { ConversionTarget } from './types';

/** A small spreadsheet with a huge print range can render to an enormous PDF: refuse results above this. */
const MAX_OUTPUT_BYTES = 200 * 1024 * 1024;

/** Whether the bytes are a file of the target format: a PDF header in the first 1 KB, or a ZIP (Office) package. */
export function isTargetFormat(bytes: Uint8Array, target: ConversionTarget): boolean {
  if (target === 'pdf' || target === 'pdfa') return Buffer.from(bytes.subarray(0, 1024)).includes('%PDF-');
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04; // PK\3\4
}

/**
 * A provider's converted file, at most MAX_OUTPUT_BYTES. A download that stalls past the provider timeout is
 * reported as a conversion timeout, and anything that is not the requested format (say a proxy's HTML error page
 * sent with status 200) as a failed conversion, so it is never handed to the user as their document.
 */
export async function readOutput(
  res: Response,
  target: ConversionTarget,
  provider: string,
): Promise<Uint8Array> {
  let out: Buffer;
  try {
    out = await readLimitedBytes(
      res,
      MAX_OUTPUT_BYTES,
      () => new ApiError('PROVIDER_REFUSED', 'api.outputTooLarge'),
    );
  } catch (error) {
    if (providerTimedOut(error)) throw new ApiError('PROVIDER_ERROR', 'api.conversionTimeout');
    throw error;
  }
  if (!isTargetFormat(out, target)) {
    console.error(`[conversion] ${provider} returned a file that is not ${target}`);
    throw new ApiError('PROVIDER_ERROR', 'api.conversionFailed');
  }
  return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
}
