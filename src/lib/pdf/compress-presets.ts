/**
 * Compression presets. Kept free of pdf-lib imports so UI code can use them
 * without pulling the PDF engine into the main-thread bundle.
 */
export type CompressionLevel = 'max' | 'balanced' | 'high';

export const LEVEL_PRESETS: Record<
  CompressionLevel,
  { maxDimension: number; quality: number; convertLossless: boolean }
> = {
  max: { maxDimension: 1200, quality: 0.5, convertLossless: true },
  balanced: { maxDimension: 2000, quality: 0.72, convertLossless: true },
  high: { maxDimension: 3000, quality: 0.85, convertLossless: false },
};
