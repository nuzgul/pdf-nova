import { runPdfTask } from '@/lib/pdf/client';
import { A4_LONG_SIDE_PT, imagePageDpi } from '@/lib/pdf/image-page';
import { isImageFile } from '@/lib/utils/format';
import { prepareImage } from './images';

/**
 * Pictures become one-page PDFs, so a PDF tool (the editor) can open a photo or a scan saved as an image.
 * The page takes the picture's shape; its long side is A4's, or less for a small picture (image-page.ts).
 * Other files pass through untouched. Browser only; nothing is uploaded.
 */
export async function imagesAsPdfFiles(files: File[]): Promise<File[]> {
  return Promise.all(
    files.map(async (file) => {
      if (!isImageFile(file)) return file;
      // Decoded with the camera's orientation applied, the same way prepareImage embeds it.
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const dpi = imagePageDpi(bitmap.width, bitmap.height, A4_LONG_SIDE_PT);
      bitmap.close();
      const bytes = await runPdfTask('imagesToPdf', [{ ...(await prepareImage(file)), dpi }], {
        pageSize: 'fit',
      });
      return new File([bytes as BlobPart], `${file.name.replace(/\.[^.]+$/, '')}.pdf`, {
        type: 'application/pdf',
        lastModified: file.lastModified,
      });
    }),
  );
}
