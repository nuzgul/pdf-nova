/**
 * Server-side conversions (Word, Excel, PowerPoint, images → PDF and back; src/features/cloud/
 * CloudConvertWorkspace.tsx). The file is uploaded to our server: the upload notice and the checksum note are in
 * the shared `cloud-shared` namespace.
 */
const cloudConvert = {
  /** Panel under the file picker once a file is chosen. */
  source: {
    title: 'Source document',
  },
  /** Progress message while the file is sent and converted. */
  uploading: 'Uploading and converting…',
  /** Main button. */
  run: 'Convert & Download',
};

export default cloudConvert;
