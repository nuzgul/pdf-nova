/** Remove PDF Metadata workspace (src/features/metadata). "Redact PDF" is a tool name (src/i18n/messages/<locale>/tools). */
const metadata = {
  choose: 'Choose a PDF',

  /** Left panel: the properties found in the file. */
  properties: {
    title: 'Hidden document properties',
    reading: 'Reading metadata…',
    present: 'Present',
    notSet: 'Not set',
    note: 'Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.',
  },

  /** Names of the properties: labels in the list and of the fields in the editor. */
  fields: {
    title: 'Title',
    author: 'Author',
    subject: 'Subject',
    keywords: 'Keywords',
    /** The application that created the file. */
    creator: 'Creator (app)',
    /** The software that produced the PDF. */
    producer: 'Producer',
    created: 'Created',
    modified: 'Modified',
    xmp: 'XMP metadata packet',
  },

  /** Right panel. */
  clean: {
    title: 'Clean or edit',
    removeAll: 'Remove all metadata',
    removeAllHint: 'Clears every property above, including the XMP packet.',
    /** Placeholder of the property fields (Title, Author, Subject, Keywords). */
    placeholder: 'Leave empty to remove',
    removeButton: 'Remove Metadata & Download',
    saveButton: 'Save Properties & Download',
    removedTitle: 'Metadata removed',
    updatedTitle: 'Properties updated',
  },

  steps: {
    reading: 'Reading file…',
    removing: 'Removing metadata…',
    updating: 'Updating properties…',
  },
};

export default metadata;
