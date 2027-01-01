import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: 'تحديد ونقل',
      // Click to select. Drag a box or Shift+click to select several, then drag to move them
      hint: 'انقر للتحديد. اسحب مربعًا أو استخدم Shift مع النقر لتحديد عدة عناصر، ثم اسحبها لنقلها',
    },
    editText: {
      // Edit Text
      label: 'تحرير النص',
      // Click text to edit it or drag it to move it. Drag a box from an empty spot, or Shift+click, to select several
      hint: 'انقر على النص لتحريره أو اسحبه لنقله. اسحب مربعًا من مكان فارغ، أو استخدم Shift مع النقر، لتحديد عدة عناصر',
    },
    text: {
      // Add Text
      label: 'إضافة نص',
      // Click or drag to add a text box
      hint: 'انقر أو اسحب لإضافة مربع نص',
    },
    highlight: {
      // Highlight
      label: 'تمييز',
      // Drag over text to highlight it
      hint: 'اسحب فوق النص لتمييزه',
    },
    note: {
      // Comment
      label: 'تعليق',
      // Click to place a comment
      hint: 'انقر لوضع تعليق',
    },
    ink: {
      // Draw
      label: 'رسم',
      // Draw freehand
      hint: 'ارسم بحرية',
    },
    rect: {
      // Rectangle
      label: 'مستطيل',
      // Drag to draw a rectangle
      hint: 'اسحب لرسم مستطيل',
    },
    ellipse: {
      // Ellipse
      label: 'شكل بيضاوي',
      // Drag to draw an ellipse
      hint: 'اسحب لرسم شكل بيضاوي',
    },
    line: {
      // Line
      label: 'خط',
      // Drag to draw a line
      hint: 'اسحب لرسم خط',
    },
    arrow: {
      // Arrow
      label: 'سهم',
      // Drag to draw an arrow
      hint: 'اسحب لرسم سهم',
    },
    image: {
      // Image
      label: 'صورة',
      // Insert a JPG or PNG image
      hint: 'أدرج صورة JPG أو PNG',
    },
    whiteout: {
      // Whiteout
      label: 'تغطية بيضاء',
      // Cover content with white (visual only)
      hint: 'غطِّ المحتوى بالأبيض (بصريًا فقط)',
    },
    link: {
      // Link
      label: 'رابط',
      // Drag over an area to make it a link
      hint: 'اسحب فوق منطقة لجعلها رابطًا',
    },
    signature: {
      // Signature
      label: 'توقيع',
      // Draw, type or upload a signature
      hint: 'ارسم توقيعًا أو اكتبه أو ارفعه',
    },
    redact: {
      // Redact
      label: 'تنقيح',
      // Keep your edits and open permanent redaction settings
      hint: 'احتفظ بتعديلاتك وافتح إعدادات التنقيح الدائم',
    },
    date: {
      // Date
      label: 'التاريخ',
      // Insert today's date
      hint: 'أدرج تاريخ اليوم',
    },
  },
  toolbar: {
    // Undo
    undo: 'تراجع',
    // Undo (Ctrl+Z)
    undoTitle: 'تراجع (Ctrl+Z)',
    // Redo
    redo: 'إعادة',
    // Redo (Ctrl+Shift+Z)
    redoTitle: 'إعادة (Ctrl+Shift+Z)',
    // Zoom out
    zoomOut: 'تصغير',
    // Zoom in
    zoomIn: 'تكبير',
    // {value}%
    zoomValue: '{value}%',
    // Fit width
    fitWidth: 'ملاءمة العرض',
    // Save
    save: 'حفظ',
    // Save your changes on this device (no download)
    saveTitle: 'حفظ التغييرات على هذا الجهاز (دون تنزيل)',
    // Download PDF
    download: 'تنزيل PDF',
    // Download the PDF with your changes
    downloadTitle: 'تنزيل ملف PDF مع تغييراتك',
    // Editing tools
    toolsLabel: 'أدوات التحرير',
    // Scroll tools left
    scrollBack: 'تمرير الأدوات إلى اليسار',
    // Scroll tools right
    scrollForward: 'تمرير الأدوات إلى اليمين',
  },
  status: {
    // Unsaved changes
    unsaved: 'تغييرات غير محفوظة',
    // All changes saved on this device
    saved: 'تم حفظ جميع التغييرات على هذا الجهاز',
    // Saved and downloaded
    downloaded: 'تم الحفظ والتنزيل',
  },
  bar: {
    // Previous page
    prevPage: 'الصفحة السابقة',
    // Next page
    nextPage: 'الصفحة التالية',
    // Page number
    pageNumber: 'رقم الصفحة',
    // Page thumbnails
    pagesPanel: 'مصغرات الصفحات',
    // Inspector panel
    inspectorPanel: 'لوحة الفاحص',
    // Pin Inspector
    pin: 'تثبيت الفاحص',
    // Unpin Inspector
    unpin: 'إلغاء تثبيت الفاحص',
    // Focus mode
    focus: 'وضع التركيز',
    // Focus mode (Ctrl+Shift+F)
    focusTitle: 'وضع التركيز (Ctrl+Shift+F)',
    // Exit focus
    exitFocus: 'إنهاء التركيز',
    // Zoom options
    zoomMenu: 'خيارات التكبير',
    // Fit page
    fitPage: 'ملاءمة الصفحة',
    // Actual size (100%)
    actualSize: 'الحجم الفعلي (100%)',
    // Custom zoom (%)
    customZoom: 'تكبير مخصص (%)',
    // Reset zoom
    resetZoom: 'إعادة ضبط التكبير',
    // Help
    help: 'مساعدة',
    // More actions
    more: 'إجراءات أخرى',
    // Shift+click or drag a box from an empty spot to select several things; drag or delete them together.
    selectionTips:
      'اضغط Shift مع النقر أو اسحب مربعًا من مكان فارغ لتحديد عدة عناصر، ثم انقلها أو احذفها معًا.',
    // Ctrl+A selects all on the page. Ctrl+C copies what is selected, Ctrl+X cuts it and Ctrl+V pastes it, on this page or another. Ctrl with + or − zooms, Ctrl+0 resets the zoom.
    shortcutTips:
      'Ctrl+A يحدد كل ما في الصفحة. Ctrl+C ينسخ المحدد، وCtrl+X يقصه، وCtrl+V يلصقه في هذه الصفحة أو في صفحة أخرى. Ctrl مع + أو − للتكبير والتصغير، وCtrl+0 لإعادة ضبط التكبير.',
  },
  hintBar: {
    // Select All
    selectAll: 'تحديد الكل',
    selected: {
      // zero: {count} selected
      zero: '{count} محدد',
      // one: {count} selected
      one: 'كائن واحد محدد',
      // two: {count} selected
      two: 'كائنان محددان',
      // few: {count} selected
      few: '{count} كائنات محددة',
      // many: {count} selected
      many: '{count} كائنًا محددًا',
      // other: {count} selected
      other: '{count} كائن محدد',
    },
    // Copy
    copy: 'نسخ',
    // Copy (Ctrl+C)
    copyTitle: 'نسخ (Ctrl+C)',
    // Paste
    paste: 'لصق',
    // Paste (Ctrl+V)
    pasteTitle: 'لصق (Ctrl+V)',
    // Duplicate
    duplicate: 'تكرار',
    // Delete
    delete: 'حذف',
  },
  pages: {
    // Pages ({count})
    title: 'الصفحات ({count})',
    // Pages
    label: 'الصفحات',
    // Go to page
    goTo: 'الانتقال إلى صفحة',
    // Open page {page}
    open: 'فتح الصفحة {page}',
    // Page {page}
    thumbnail: 'الصفحة {page}',
    // Pg {page}
    short: 'ص {page}',
    // Pg {page} · {edits}
    shortWithEdits: 'ص {page} · {edits}',
    edits: {
      // zero: {count} edits
      zero: '{count} تعديل',
      // one: {count} edit
      one: 'تعديل واحد',
      // two: {count} edits
      two: 'تعديلان',
      // few: {count} edits
      few: '{count} تعديلات',
      // many: {count} edits
      many: '{count} تعديلًا',
      // other: {count} edits
      other: '{count} تعديل',
    },
  },
  inspector: {
    // Inspector
    title: 'لوحة الخصائص',
    // Settings for the next object.
    defaults: 'إعدادات الكائن التالي.',
    types: {
      // Text
      text: 'نص',
      // Image
      image: 'صورة',
      // Rectangle
      rect: 'مستطيل',
      // Ellipse
      ellipse: 'شكل بيضاوي',
      // Line
      line: 'خط',
      // Drawing
      ink: 'رسم',
      // Whiteout
      whiteout: 'تغطية بيضاء',
      // Highlight
      highlight: 'تمييز',
      // Link
      link: 'رابط',
      // Comment
      note: 'تعليق',
      // Signature
      signature: 'توقيع',
    },
    // Bring forward
    bringForward: 'إحضار للأمام',
    // Send backward
    sendBackward: 'إرسال للخلف',
    // Duplicate
    duplicate: 'تكرار',
    // Duplicate (Ctrl+D)
    duplicateTitle: 'تكرار (Ctrl+D)',
    // Delete
    delete: 'حذف',
    // Delete (Del)
    deleteTitle: 'حذف (Del)',
    multi: {
      summary: {
        // zero: {count} objects selected. Drag any selected object to move them together.
        zero: 'تم تحديد {count} كائن. اسحب أي كائن محدد لنقلها معًا.',
        // one: {count} object selected. Drag it to move it.
        one: 'تم تحديد كائن واحد. اسحبه لنقله.',
        // two: {count} objects selected. Drag any selected object to move them together.
        two: 'تم تحديد كائنين. اسحب أيًّا منهما لنقلهما معًا.',
        // few: {count} objects selected. Drag any selected object to move them together.
        few: 'تم تحديد {count} كائنات. اسحب أي كائن محدد لنقلها معًا.',
        // many: {count} objects selected. Drag any selected object to move them together.
        many: 'تم تحديد {count} كائنًا. اسحب أي كائن محدد لنقلها معًا.',
        // other: {count} objects selected. Drag any selected object to move them together.
        other: 'تم تحديد {count} كائن. اسحب أي كائن محدد لنقلها معًا.',
      },
      // Duplicate selected objects
      duplicate: 'تكرار الكائنات المحددة',
      // Delete selected objects
      delete: 'حذف الكائنات المحددة',
      // Align left
      alignLeft: 'محاذاة إلى اليسار',
      // Align center
      alignCenter: 'محاذاة إلى الوسط',
      // Align top
      alignTop: 'محاذاة إلى الأعلى',
      // Distribute horizontally
      distribute: 'توزيع أفقي',
    },
    empty: {
      // Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.
      editTextHelp:
        'انقر على نص موجود لتحرير فقرته. عند الحفظ يُزال الأصل من الملف إن أمكن، وإلا يُغطّى؛ وتُستبدل الخطوط التي يفتقر إليها ملف PDF بأقرب خط متاح.',
      // Choose a tool for its defaults, or select an object to edit it.
      chooseTool: 'اختر أداة لعرض إعداداتها الافتراضية، أو حدّد كائنًا لتحريره.',
      // Click a picture on the page to move, replace or remove it. On a scanned page, Whiteout clears an area and rebuilds the paper under it.
      pictureTip:
        'انقر على صورة في الصفحة لنقلها أو استبدالها أو إزالتها. في الصفحة الممسوحة ضوئيًا، تُفرّغ «تغطية بيضاء» منطقةً وتعيد بناء ورقها.',
      // {changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.
      summary:
        '{changes} في {pages}. الاختصارات: Del للحذف · Ctrl+Z للتراجع · Ctrl+D للتكرار · الأسهم للتحريك الدقيق · Enter لتحرير النص.',
      changes: {
        // zero: {count} changes
        zero: '{count} تغيير',
        // one: {count} change
        one: 'تغيير واحد',
        // two: {count} changes
        two: 'تغييرين',
        // few: {count} changes
        few: '{count} تغييرات',
        // many: {count} changes
        many: '{count} تغييرًا',
        // other: {count} changes
        other: '{count} تغيير',
      },
      pagesWithChanges: {
        // zero: {count} pages
        zero: '{count} صفحة',
        // one: {count} page
        one: 'صفحة واحدة',
        // two: {count} pages
        two: 'صفحتين',
        // few: {count} pages
        few: '{count} صفحات',
        // many: {count} pages
        many: '{count} صفحة',
        // other: {count} pages
        other: '{count} صفحة',
      },
    },
    sections: {
      // Transform & geometry
      geometry: 'التحويل والهندسة',
      // Typography
      typography: 'تنسيق النص',
      // Fill, stroke & effects
      fillStroke: 'التعبئة والحد والتأثيرات',
      // Stroke
      stroke: 'الحد',
      // Whiteout
      whiteout: 'التغطية البيضاء',
      // Cleared area
      area: 'منطقة مفرّغة',
      // Removed picture
      pictureGone: 'صورة محذوفة',
      // Page shape
      pageShape: 'شكل من الصفحة',
      // Highlight
      highlight: 'التمييز',
      // Appearance
      appearance: 'المظهر',
      // Link target
      linkTarget: 'وجهة الرابط',
      // Comment
      comment: 'التعليق',
    },
    // X
    x: 'X',
    // Y
    y: 'Y',
    // W
    w: 'W',
    // H
    h: 'H',
    // Rotation
    rotation: 'التدوير',
    // Opacity
    opacity: 'العتامة',
    text: {
      // Text content
      content: 'محتوى النص',
      // Original font: {font}
      originalFont: 'الخط الأصلي: {font}',
      // Closest available font: {font}
      closestFont: 'أقرب خط متاح: {font}',
      // Original glyphs kept; characters the original font lacks ({chars}) use {font}.
      mixedFont: 'تم الاحتفاظ بالحروف الأصلية؛ الأحرف غير الموجودة في الخط الأصلي ({chars}) تستخدم {font}.',
      // Original text: removed from the file when you save.
      removedOnSave: 'النص الأصلي: يُزال من الملف عند الحفظ.',
      // Covered, original kept underneath. {reason}
      covered: 'مغطّى، مع بقاء الأصل تحته. {reason}',
      // Font
      font: 'الخط',
      // {family} ({generic})
      standardOption: '{family} ({generic})',
      // Use standard PDF fonts
      useStandard: 'استخدام خطوط PDF القياسية',
      // Weight
      weight: 'السماكة',
      // Size
      size: 'الحجم',
      // Bold
      bold: 'غامق',
      // Italic
      italic: 'مائل',
      // Underline
      underline: 'تسطير',
      // Alignment
      alignment: 'المحاذاة',
      // Left
      alignLeft: 'يسار',
      // Center
      alignCenter: 'وسط',
      // Right
      alignRight: 'يمين',
      // Justify
      alignJustify: 'ضبط',
      // When text is longer
      overflow: 'عندما يكون النص أطول',
      // Auto
      overflowAuto: 'تلقائي',
      // Fit
      overflowFit: 'ملاءمة',
      // Expand
      overflowExpand: 'توسيع',
      // Wrap
      overflowWrap: 'التفاف',
      // Layout
      layout: 'التخطيط',
      // Keep layout
      layoutLock: 'الحفاظ على التخطيط',
      // Reflow paragraph
      layoutReflow: 'إعادة تنسيق الفقرة',
      // This change does not fit inside the original lines, so the paragraph is laid out again.
      layoutReflowed: 'هذا التعديل لا تتّسع له الأسطر الأصلية، لذلك يُعاد تنسيق الفقرة.',
      // The new text is {points} pt wider than the room on its line and may overlap what follows. Shorten it, or choose Reflow paragraph.
      layoutOverflow:
        'النص الجديد أعرض من المساحة المتاحة في سطره بمقدار {points} نقطة وقد يتداخل مع ما يليه. اختصره أو اختر «إعادة تنسيق الفقرة».',
      // Fitted to the box: {size} pt.
      fitted: 'مُلاءم للمربع: {size} pt.',
      // Fitted to the box: {size} pt at {percent} % width.
      fittedWidth: 'مُلاءم للمربع: {size} pt بعرض {percent} %.',
      // Color
      color: 'اللون',
      // Letter spacing
      letterSpacing: 'تباعد الأحرف',
      // Line spacing
      lineSpacing: 'تباعد الأسطر',
      // Word spacing
      wordSpacing: 'تباعد الكلمات',
      // Horizontal scale
      horizontalScale: 'المقياس الأفقي',
      // This font can’t show these characters: {chars}
      badChars: 'لا يستطيع هذا الخط عرض هذه الأحرف: {chars}',
    },
    // Fill
    fill: 'التعبئة',
    // Stroke
    stroke: 'الحد',
    // Stroke width
    strokeWidth: 'سماكة الحد',
    // Width
    width: 'العرض',
    // Color
    color: 'اللون',
    // Arrow head
    arrowHead: 'رأس السهم',
    // Cover color
    coverColor: 'لون التغطية',
    // Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.
    whiteoutNote:
      'التغطية البيضاء تغطي المحتوى بصريًا فقط. لا يزال النص الموجود تحتها قابلًا للتحديد أو الاستخراج — استخدم «تنقيح ملف PDF» لإزالته نهائيًا.',
    // This area of the scan is cleared and its paper is rebuilt from the paper around it. Ruled lines that cross it are kept.
    areaHelp:
      'هذه المنطقة من الصفحة الممسوحة مفرّغة، ويُعاد بناء ورقها من الورق المحيط بها. تبقى الخطوط المسطّرة التي تعبرها.',
    // The scan underneath stays in the file: this hides the area, it does not delete it. Use Redact PDF to remove content permanently.
    areaNote:
      'تبقى الصفحة الممسوحة الأصلية تحتها في الملف: هذا يُخفي المنطقة ولا يحذفها. استخدم «تنقيح ملف PDF» لإزالة المحتوى نهائيًا.',
    // Use a flat color instead
    areaFlat: 'استخدم لونًا موحدًا بدلًا من ذلك',
    // Replace with a picture…
    replacePicture: 'استبدال بصورة…',
    // Cut from the scan with its own pixels. Move, resize, turn or replace it; delete it to remove it from the page. The paper under it is rebuilt.
    scanPictureHelp:
      'قُصّت من الصفحة الممسوحة ببكسلاتها الأصلية. انقلها أو غيّر حجمها أو أدِرها أو استبدلها؛ واحذفها لإزالتها من الصفحة. يُعاد بناء الورق تحتها.',
    // This is the page’s own picture. Moved, resized or turned, it is saved as the same picture in the page, not compressed again. Delete it to remove it from the page.
    pagePictureHelp:
      'هذه هي صورة الصفحة الأصلية. عند نقلها أو تغيير حجمها أو تدويرها تُحفظ بوصفها الصورة نفسها داخل الصفحة، دون ضغطها مرة أخرى. احذفها لإزالتها من الصفحة.',
    // This picture replaces the page’s own picture, in the same place among the page’s content.
    pagePictureReplaced: 'تحلّ هذه الصورة محل صورة الصفحة الأصلية، في المكان نفسه بين محتويات الصفحة.',
    // The picture that was here is taken out of the page when you save. Delete this to leave the page’s picture where it was.
    pictureGoneHelp:
      'تُزال الصورة التي كانت هنا من الصفحة عند الحفظ. احذف هذا العنصر لإبقاء صورة الصفحة في مكانها.',
    // Highlight color
    highlightColor: 'لون التمييز',
    // Drag a corner to resize — the aspect ratio is kept.
    imageResize: 'اسحب زاوية لتغيير الحجم — تُحفظ نسبة الأبعاد.',
    // Comment text
    commentText: 'نص التعليق',
    link: {
      // Opens
      opens: 'يفتح',
      // Web address
      web: 'عنوان ويب',
      // Email
      email: 'بريد إلكتروني',
      // Phone number
      phone: 'رقم هاتف',
      // Page in this PDF
      page: 'صفحة في ملف PDF هذا',
      // Page
      pageField: 'الصفحة',
      // of {count}
      pageOf: 'من {count}',
      // Email address
      emailAddress: 'عنوان البريد الإلكتروني',
    },
  },
  colors: {
    // Saturation and brightness
    saturation: 'التشبّع والسطوع',
    // Saturation {saturation}%, brightness {brightness}%
    saturationValue: 'التشبّع {saturation}%، السطوع {brightness}%',
    // Pick a color from the screen
    eyedropper: 'التقاط لون من الشاشة',
    // Hue
    hue: 'الصبغة',
    // Color opacity
    opacity: 'عتامة اللون',
    // Hex
    hex: 'Hex',
    // Red
    red: 'أحمر',
    // Green
    green: 'أخضر',
    // Blue
    blue: 'أزرق',
    // Recent
    recent: 'الأخيرة',
    // Document colors
    document: 'ألوان المستند',
    // Theme
    theme: 'السمة',
    // {label} picker
    picker: 'منتقي {label}',
    // None
    none: 'بلا',
    themeNames: {
      // Obsidian
      obsidian: 'سبج',
      // Ink
      ink: 'حبر',
      // Graphite
      graphite: 'رمادي فحمي',
      // Mineral
      mineral: 'معدني',
      // Clay
      clay: 'طيني',
      // Vermilion
      vermilion: 'زنجفري',
      // Signal red
      signalRed: 'أحمر الإشارة',
      // Blush
      blush: 'وردي فاتح',
      // Bone
      bone: 'عاجي',
      // Mist
      mist: 'ضبابي',
      // Alabaster
      alabaster: 'مرمري',
      // White
      white: 'أبيض',
    },
  },
  numberField: {
    // Increase {label}
    increase: 'زيادة {label}',
    // Decrease {label}
    decrease: 'تقليل {label}',
  },
  fonts: {
    // Font Library
    library: 'مكتبة الخطوط',
    // Font Library: {font}
    libraryWith: 'مكتبة الخطوط: {font}',
    // Search fonts
    searchLabel: 'البحث في الخطوط',
    // Search fonts…
    searchPlaceholder: 'ابحث في الخطوط…',
    // No fonts match “{query}”.
    noMatch: 'لا توجد خطوط تطابق «{query}».',
    // I have permission to embed my uploaded font in PDFs.
    licensed: 'لدي إذن بتضمين الخط الذي رفعته في ملفات PDF.',
    // Upload Font
    upload: 'رفع خط',
    // TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
    uploadHint:
      'TTF أو OTF أو WOFF أو WOFF2، حتى 5 MB. تُحمَّل الخطوط عند الطلب. تبقى الخطوط المرفوعة على هذا الجهاز وتُضمَّن في ملفات PDF المصدَّرة.',
    // Loading font…
    loading: 'جارٍ تحميل الخط…',
    groups: {
      // Document fonts
      document: 'خطوط المستند',
      // Recently used
      recent: 'المستخدمة مؤخرًا',
      // Uploaded
      uploaded: 'المرفوعة',
      // On this computer
      device: 'على هذا الكمبيوتر',
      // PDF standard
      standard: 'خطوط PDF القياسية',
      // PDF NOVA fonts
      library: 'خطوط PDF NOVA',
    },
    // Reading the fonts in this document…
    readingDocument: 'جارٍ قراءة الخطوط في هذا المستند…',
    // No fonts found in this document.
    noDocumentFonts: 'لم يُعثر على خطوط في هذا المستند.',
    // Built into every PDF reader ({generic})
    builtIn: 'مدمج في كل برامج قراءة PDF ({generic})',
    generic: {
      // sans-serif
      sans: 'بدون زوائد',
      // serif
      serif: 'بزوائد',
      // monospace
      monospace: 'أحادي العرض',
    },
    // {font}-compatible
    compatible: 'متوافق مع {font}',
    // Original font of this text
    originalOfText: 'الخط الأصلي لهذا النص',
    // Closest available: {font}
    closestAvailable: 'أقرب خط متاح: {font}',
    // Uses: {font}
    uses: 'يستخدم: {font}',
    // {font} (original)
    original: '{font} (الأصلي)',
    // {font}, {compatible}-compatible
    triggerCompatible: '{font}، متوافق مع {compatible}',
    // {font} (this computer)
    triggerDevice: '{font} (هذا الكمبيوتر)',
    device: {
      // Use this computer’s fonts
      use: 'استخدام خطوط هذا الكمبيوتر',
      // For letters this PDF’s fonts lack, use the same fonts if they are installed here. Your browser asks for permission; fonts are read on this device only.
      hint: 'للحروف التي تفتقر إليها خطوط ملف PDF هذا، استخدم الخطوط نفسها إذا كانت مثبّتة هنا. سيطلب المتصفح إذنك؛ وتُقرأ الخطوط على هذا الجهاز فقط.',
      // The browser did not allow access to this computer’s fonts.
      denied: 'لم يسمح المتصفح بالوصول إلى خطوط هذا الكمبيوتر.',
      // None of this document’s fonts is installed on this computer.
      none: 'لا يوجد أي من خطوط هذا المستند مثبّتًا على هذا الكمبيوتر.',
      // Found on this computer: {fonts}.
      found: 'تم العثور على هذه الخطوط على هذا الكمبيوتر: {fonts}.',
      // {font} cannot be used: {reason}
      refused: 'تعذّر استخدام {font}: {reason}',
      // Installed on this computer
      note: 'مثبّت على هذا الكمبيوتر',
    },
  },
  kept: {
    // Part of this text is inside a shared page object (a form XObject), which is not rewritten.
    form: 'جزء من هذا النص داخل كائن صفحة مشترك (form XObject)، ولا يُعاد كتابته.',
    // This text also clips other content, so removing it could change the page.
    clip: 'يُستخدم هذا النص أيضًا لقصّ محتوى آخر، لذا قد تؤدي إزالته إلى تغيير الصفحة.',
    // The font of this text cannot be read well enough to rewrite it safely.
    font: 'لا يمكن قراءة خط هذا النص بدرجة كافية لإعادة كتابته بأمان.',
    // Vertical text is not rewritten.
    vertical: 'لا يُعاد كتابة النص العمودي.',
    // The original text was not found in the page content.
    notFound: 'لم يُعثر على النص الأصلي في محتوى الصفحة.',
    // This page’s content could not be read completely.
    page: 'تعذّرت قراءة محتوى هذه الصفحة بالكامل.',
    // Removing it would have moved other content, so it was not rewritten.
    check: 'كانت إزالته ستؤدي إلى تحريك محتوى آخر، لذلك لم يُعد كتابته.',
    // This file could not be read in detail.
    noScan: 'تعذّرت قراءة هذا الملف بالتفصيل.',
    // This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.
    scan: 'هذه الصفحة صورة ممسوحة ضوئيًا: تُرسم الكلمات الجديدة فوقها وتبقى الكلمات القديمة في الصورة تحتها.',
  },
  keptPictures: {
    // This picture belongs to an annotation, not to the page content.
    annotation: 'هذه الصورة تنتمي إلى تعليق توضيحي، لا إلى محتوى الصفحة.',
    // This picture is part of a repeating pattern fill.
    pattern: 'هذه الصورة جزء من تعبئة نمطية متكررة.',
    // This picture is a character of a Type 3 font.
    type3: 'هذه الصورة حرف في خط من النوع Type 3.',
    // This picture has no area on the page.
    flat: 'ليست لهذه الصورة مساحة على الصفحة.',
    // This picture was not found on the page.
    index: 'لم يتم العثور على هذه الصورة في الصفحة.',
    // A picture can only be changed once in one save.
    twice: 'لا يمكن تغيير الصورة إلا مرة واحدة في كل عملية حفظ.',
    // The new place of the picture is not a valid box.
    box: 'المكان الجديد للصورة ليس مستطيلًا صالحًا.',
    // The new picture could not be read.
    image: 'تعذّرت قراءة الصورة الجديدة.',
    // This picture is clipped, and outside its clip it would lose part of how it is drawn, so it was not moved there.
    raise: 'هذه الصورة مقصوصة، وخارج قصّتها ستفقد جزءًا من طريقة رسمها، لذلك لم تُنقل إلى هناك.',
    // Changing it would have moved other content, so the page was left as it was.
    check: 'كان التغيير سيحرّك محتوى آخر، لذلك تُركت الصفحة كما هي.',
  },
  styleWarnings: {
    // Text color could not be matched reliably; check the replacement before saving.
    colorUnmatched: 'تعذّرت مطابقة لون النص بشكل موثوق؛ تحقق من البديل قبل الحفظ.',
    // The original color uses a special color space; the replacement uses the closest screen color.
    colorSpace: 'يستخدم اللون الأصلي فضاءً لونيًا خاصًا؛ ويستخدم البديل أقرب لون معروض على الشاشة.',
    // This paragraph mixes styles; it is edited in its main style.
    mixed: 'تخلط هذه الفقرة أنماطًا مختلفة؛ ويجري تحريرها بنمطها الرئيسي.',
    // Font, size and color were estimated from the scanned picture; check the replacement before saving.
    scanned: 'قُدِّر الخط والحجم واللون من الصورة الممسوحة ضوئيًا؛ تحقّق من النص البديل قبل الحفظ.',
  },
  fontErrors: {
    // No weights available.
    noWeights: 'لا توجد سماكات متاحة.',
    // Unknown font.
    unknownFont: 'خط غير معروف.',
    // Invalid font weight.
    invalidWeight: 'سماكة خط غير صالحة.',
    // This family does not include that style. Choose another family or regular style.
    noStyle: 'لا تتضمن هذه العائلة ذلك النمط. اختر عائلة أخرى أو النمط العادي.',
    // This font could not be loaded.
    loadFailed: 'تعذّر تحميل هذا الخط.',
    // Ten custom fonts are already loaded. Close the document to release them before uploading more.
    tooMany: 'تم تحميل عشرة خطوط مخصصة بالفعل. أغلق المستند لتحريرها قبل رفع المزيد.',
    // Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    badFile: 'اختر خط TTF أو OTF أو WOFF أو WOFF2 بحجم أقل من 5 MB.',
    // Font validation timed out.
    timeout: 'انتهت مهلة التحقق من الخط.',
    // The font could not be validated.
    notValidated: 'تعذّر التحقق من الخط.',
    // Font collections are not supported.
    collections: 'مجموعات الخطوط غير مدعومة.',
    // Unsupported font structure.
    structure: 'بنية خط غير مدعومة.',
    // The font could not be read.
    unreadable: 'تعذّرت قراءة الخط.',
    // This font is no longer in the document.
    notInDocument: 'لم يعد هذا الخط في المستند.',
    // Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.
    syntheticStyle:
      'ارفع ملف الخط الغامق أو المائل المطابق لاستخدام ذلك النمط. لا تُصدَّر الأنماط الاصطناعية.',
    // An uploaded font has the weight of its own file. Upload another file for another weight.
    uploadedWeight: 'للخط المرفوع سماكة ملفه نفسه. ارفع ملفًا آخر لسماكة أخرى.',
    // This font prohibits outline embedding. Choose a font licensed for PDF embedding.
    noEmbedding: 'يمنع هذا الخط تضمين المخطط العام للأحرف. اختر خطًا مرخّصًا للتضمين في PDF.',
    // This font permits preview/print embedding only, not editable PDF embedding.
    previewOnly: 'يسمح هذا الخط بالتضمين للمعاينة/الطباعة فقط، وليس بالتضمين القابل للتحرير في PDF.',
    // The font table directory is invalid.
    tableDirectory: 'دليل جداول الخط غير صالح.',
    // This WOFF or WOFF2 font could not be decoded.
    woffDecode: 'تعذّر فك ترميز خط WOFF أو WOFF2 هذا.',
    // This font is larger than 5 MB once decoded. Use a smaller font file.
    tooBigDecoded: 'يتجاوز حجم هذا الخط 5 MB بعد فك الترميز. استخدم ملف خط أصغر.',
    // This font has no readable embedding permissions.
    noPermissions: 'لا تتوفر لهذا الخط أذونات تضمين يمكن قراءتها.',
    // Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    fileSize: 'استخدم خط TTF أو OTF أو WOFF أو WOFF2 بحجم أقل من 5 MB.',
    // This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.
    woff2NotConverted:
      'لم يُحوَّل خط WOFF2 هذا إلى برنامج خط، لذلك لا يمكن تضمينه. ارفع ملف TTF أو OTF أو WOFF بدلًا منه.',
    // This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.
    woffNoSubset:
      'لا يمكن إنشاء مجموعة فرعية من خط WOFF هذا، لذلك لا يمكن تضمينه. ارفع ملف TTF أو OTF الخاص به بدلًا منه.',
    // This is not a supported TTF, OTF, WOFF or WOFF2 font.
    unsupportedType: 'هذا ليس خط TTF أو OTF أو WOFF أو WOFF2 مدعومًا.',
    // The font contains an invalid table.
    invalidTable: 'يحتوي الخط على جدول غير صالح.',
    // The font permissions table is invalid.
    permissionsTable: 'جدول أذونات الخط غير صالح.',
    // This WOFF2 font is damaged and could not be decoded.
    woff2Damaged: 'خط WOFF2 هذا تالف وتعذّر فك ترميزه.',
    // This installed font is larger than 5 MB, too large to embed.
    deviceTooBig: 'هذا الخط المثبّت أكبر من 5 MB، وهو كبير جدًا لتضمينه.',
    // This face was not found in its font collection file.
    deviceCollection: 'لم يتم العثور على هذا الوجه في ملف مجموعة الخطوط الخاص به.',
  },
  stage: {
    // Page {page} editing surface
    surface: 'سطح تحرير الصفحة {page}',
    // Little plain paper around this area: the fill may show. Put its edges on plain paper.
    areaDoubt: 'الورق العادي حول هذه المنطقة قليل: قد تظهر التعبئة. ضع حوافها على ورق عادي.',
    // Move text box
    moveBox: 'نقل مربع النص',
    // Drag to move this text box
    moveBoxTitle: 'اسحب لنقل مربع النص هذا',
    // Text
    textBox: 'نص',
    // Rotate
    rotate: 'تدوير',
    // Edit this paragraph — click to edit, drag to move
    editParagraph: 'حرّر هذه الفقرة — انقر للتحرير، واسحب للنقل',
    // Edit this text — click to edit, drag to move
    editLine: 'حرّر هذا النص — انقر للتحرير، واسحب للنقل',
    // Drag to move this text — double-click to edit it
    dragToMove: 'اسحب لنقل هذا النص — انقر نقرًا مزدوجًا لتحريره',
  },
  notices: {
    // This page has no editable text. You can still add text, whiteout and other objects on top.
    noEditableText:
      'لا تحتوي هذه الصفحة على نص قابل للتعديل. لا يزال بإمكانك إضافة نص وطمس وعناصر أخرى فوقها.',
    // This page is a scan (a picture of a page). Reading its text on your device…
    scanReading: 'هذه الصفحة ممسوحة ضوئيًا (صورة لصفحة). تجري قراءة نصها على جهازك…',
    // This page is a scan: its lines were read on your device (OCR). Click a line to change it. New words are drawn to look like the scan and the words you leave alone keep their own pixels. OCR can misread, so check the line you change.
    scanRead:
      'هذه الصفحة ممسوحة ضوئيًا: قُرئت سطورها على جهازك (التعرّف الضوئي على الحروف). انقر على سطر لتغييره. تُرسم الكلمات الجديدة لتشبه الصفحة الممسوحة، وتحتفظ الكلمات التي لا تغيّرها ببكسلاتها الأصلية. قد يخطئ التعرّف الضوئي: تحقّق من السطر الذي تغيّره.',
    // This page is a picture and no text could be read in it. You can still add text, whiteout and other objects on top.
    scanNoText:
      'هذه الصفحة صورة ولم يُعثر فيها على نص يمكن قراءته. لا يزال بإمكانك إضافة نص وطمس وعناصر أخرى فوقها.',
    // This scanned page could not be read (the text reader did not start). You can still add text, whiteout and other objects on top.
    scanFailed:
      'تعذّرت قراءة هذه الصفحة الممسوحة ضوئيًا (لم يبدأ قارئ النص). لا يزال بإمكانك إضافة نص وطمس وعناصر أخرى فوقها.',
    // The text of this page was converted to shapes (outlines): no letters are left to edit as text. You can cover it and add new text on top.
    outlinedText:
      'حُوِّل نص هذه الصفحة إلى أشكال (مسارات): لم تبقَ حروف يمكن تعديلها كنص. يمكنك تغطيته وإضافة نص جديد فوقه.',
    // The text of this page cannot be read reliably (its fonts carry no usable character codes), so it cannot be edited as text here. You can cover it and add new text on top.
    unreadableText:
      'تتعذّر قراءة نص هذه الصفحة بصورة موثوقة (خطوطها لا توفّر رموز حروف صالحة للاستخدام)، لذلك لا يمكن تعديله كنص هنا. يمكنك تغطيته وإضافة نص جديد فوقه.',
    // The existing text on this page could not be read. You can still add text and other objects.
    textUnreadable: 'تعذّرت قراءة النص الموجود في هذه الصفحة. لا يزال بإمكانك إضافة نص وكائنات أخرى.',
    // That image could not be read. Try a JPG or PNG.
    imageUnreadable: 'تعذّرت قراءة تلك الصورة. جرّب صورة JPG أو PNG.',
    // This page is a scan: the area is cleared and its paper rebuilt from the paper around it. Replace it with a picture in the panel, or leave it empty.
    scanArea:
      'هذه الصفحة ممسوحة ضوئيًا: المنطقة مفرّغة ويُعاد بناء ورقها من الورق المحيط بها. استبدلها بصورة في لوحة الخصائص، أو اتركها فارغة.',
    // Reading the text in this picture on your device…
    pictureReading: 'تجري قراءة النص في هذه الصورة على جهازك…',
    // The text in this picture was read on your device (OCR). Click a line to change it: new words are drawn to look like the picture, which stays underneath. OCR can misread, so check the line you change.
    pictureRead:
      'قُرئ النص في هذه الصورة على جهازك (التعرّف الضوئي على الحروف). انقر على سطر لتغييره: تُرسم الكلمات الجديدة لتشبه الصورة التي تبقى تحتها. قد يخطئ التعرّف الضوئي: تحقّق من السطر الذي تغيّره.',
    // No text could be read in this picture. To move or replace the picture itself, use Select & Move.
    pictureNoText: 'تعذّرت قراءة أي نص في هذه الصورة. لنقل الصورة نفسها أو استبدالها، استخدم «تحديد ونقل».',
    // This picture was taken off the page. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it. It is saved as the page’s own picture, not compressed again.
    pagePicture:
      'رُفعت هذه الصورة عن الصفحة. اسحبها لنقلها، واسحب زاوية لتغيير حجمها، واستبدلها في لوحة الخصائص، أو اضغط Del لحذفها. تُحفظ بوصفها صورة الصفحة الأصلية، دون ضغطها مرة أخرى.',
    // This shape belongs to the page. Drag it to move it, pull a handle to resize it, change its colours in the panel, or press Delete to remove it. It stays under the text drawn over it. Alt+click selects the shape underneath.
    pageShape:
      'هذا الشكل جزء من الصفحة. اسحبه لنقله، واسحب مقبضًا لتغيير حجمه، وغيّر ألوانه في لوحة الخصائص، أو اضغط Del لحذفه. يبقى تحت النص المرسوم فوقه. Alt+نقرة تحدد الشكل الموجود تحته.',
    // A shape of this page could not be changed inside the page, so it stays as it was.
    shapeKept: 'تعذّر تعديل أحد أشكال هذه الصفحة داخل الصفحة، فبقي كما كان.',
    // Only a box-shaped page shape can be copied or duplicated.
    shapeCopy: 'لا يمكن نسخ أو تكرار إلا شكل مستطيل من أشكال الصفحة.',
    copied: {
      // zero: {count} items copied. Paste them on this page or another one.
      zero: 'لم يُنسخ أي عنصر.',
      // one: {count} item copied. Paste it on this page or another one.
      one: 'تم نسخ عنصر واحد. الصقه في هذه الصفحة أو في صفحة أخرى.',
      // two: {count} items copied. Paste them on this page or another one.
      two: 'تم نسخ عنصرين. الصقهما في هذه الصفحة أو في صفحة أخرى.',
      // few: {count} items copied. Paste them on this page or another one.
      few: 'تم نسخ {count} عناصر. الصقها في هذه الصفحة أو في صفحة أخرى.',
      // many: {count} items copied. Paste them on this page or another one.
      many: 'تم نسخ {count} عنصرًا. الصقها في هذه الصفحة أو في صفحة أخرى.',
      // other: {count} items copied. Paste them on this page or another one.
      other: 'تم نسخ {count} عنصر. الصقها في هذه الصفحة أو في صفحة أخرى.',
    },
    // This picture was taken off the scan. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it.
    scanPicture:
      'رُفعت هذه الصورة عن الصفحة الممسوحة. اسحبها لنقلها، واسحب زاوية لتغيير حجمها، واستبدلها في لوحة الخصائص، أو اضغط Del لحذفها.',
    // Already downloaded — no new changes.
    alreadyDownloaded: 'تم التنزيل بالفعل — لا توجد تغييرات جديدة.',
    // Download again
    downloadAgain: 'تنزيل مرة أخرى',
    // Replacing text: when you save, the original text is removed from the file and your text takes its place.
    replacing: 'استبدال النص: عند الحفظ يُزال النص الأصلي من الملف ويحلّ نصك محله.',
    // Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.
    covered: 'مغطّى، مع بقاء الأصل تحته: {reason} استخدم «تنقيح ملف PDF» لإزالته نهائيًا.',
    // this text cannot be removed from the file.
    noReason: 'لا يمكن إزالة هذا النص من الملف.',
    // Dismiss
    dismiss: 'إغلاق',
  },
  export: {
    // Export
    title: 'التصدير',
    // This PDF is digitally signed. Saving any change invalidates its signature: the saved copy will no longer verify as signed.
    signed:
      'ملف PDF هذا موقّع رقميًا. حفظ أي تغيير يُبطل توقيعه: لن يُتحقَّق من النسخة المحفوظة على أنها موقّعة.',
    // Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.
    note: 'تُكتب تغييراتك على الصفحات الأصلية؛ ويُزال النص المستبدَل حيثما أمكن، ويُحتفظ بكل ما عداه في ملف PDF. تتم التعديلات على هذا الجهاز.',
    // Opening pages…
    openingPages: 'جارٍ فتح الصفحات…',
    // Add something to the document first.
    nothingToSave: 'أضف شيئًا إلى المستند أولًا.',
    // A link on page {page} needs attention: {problem}
    linkProblem: 'يحتاج رابط في الصفحة {page} إلى انتباهك: {problem}',
    // Text on page {page} contains characters its font can’t show. Choose another font.
    badChars: 'يحتوي النص في الصفحة {page} على أحرف لا يستطيع خطه عرضها. اختر خطًا آخر.',
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    applying: {
      // zero: Applying {count} changes…
      zero: 'جارٍ تطبيق {count} تغيير…',
      // one: Applying {count} change…
      one: 'جارٍ تطبيق تغيير واحد…',
      // two: Applying {count} changes…
      two: 'جارٍ تطبيق تغييرين…',
      // few: Applying {count} changes…
      few: 'جارٍ تطبيق {count} تغييرات…',
      // many: Applying {count} changes…
      many: 'جارٍ تطبيق {count} تغييرًا…',
      // other: Applying {count} changes…
      other: 'جارٍ تطبيق {count} تغيير…',
    },
    // Exporting PDF: {done} / {total} pages
    exporting: 'جارٍ تصدير PDF: {done} / {total} صفحة',
    // Checking the text in the saved PDF…
    checking: 'جارٍ فحص النص في ملف PDF المحفوظ…',
    pages: {
      // zero: {count} pages
      zero: '{count} صفحة',
      // one: {count} page
      one: 'صفحة واحدة',
      // two: {count} pages
      two: 'صفحتان',
      // few: {count} pages
      few: '{count} صفحات',
      // many: {count} pages
      many: '{count} صفحة',
      // other: {count} pages
      other: '{count} صفحة',
    },
    // edited
    suffixEdited: 'معدل',
    // annotated
    suffixAnnotated: 'بتعليقات',
    // signed
    suffixSigned: 'موقع',
    kept: {
      // zero: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      zero: 'تعذّرت إزالة {count} فقرة مستبدَلة من الملف: غُطّيت مع بقاء الأصل تحتها. {reason}',
      // one: {count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}
      one: 'تعذّرت إزالة فقرة مستبدَلة واحدة من الملف: غُطّيت مع بقاء الأصل تحتها. {reason}',
      // two: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      two: 'تعذّرت إزالة فقرتين مستبدَلتين من الملف: غُطّيتا مع بقاء الأصل تحتهما. {reason}',
      // few: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      few: 'تعذّرت إزالة {count} فقرات مستبدَلة من الملف: غُطّيت مع بقاء الأصل تحتها. {reason}',
      // many: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      many: 'تعذّرت إزالة {count} فقرة مستبدَلة من الملف: غُطّيت مع بقاء الأصل تحتها. {reason}',
      // other: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      other: 'تعذّرت إزالة {count} فقرة مستبدَلة من الملف: غُطّيت مع بقاء الأصل تحتها. {reason}',
    },
    keptPictures: {
      // zero: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      zero: 'تعذّر تغيير {count} صورة في الصفحة نفسها: الأصول مغطاة ومحفوظة تحتها، والصور مرسومة فوقها. {reason}',
      // one: {count} picture could not be changed in the page itself: the original is covered and kept underneath, and the picture is drawn on top. {reason}
      one: 'تعذّر تغيير صورة واحدة في الصفحة نفسها: الأصل مغطى ومحفوظ تحته، والصورة مرسومة فوقه. {reason}',
      // two: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      two: 'تعذّر تغيير صورتين في الصفحة نفسها: الأصلان مغطيان ومحفوظان تحتهما، والصورتان مرسومتان فوقهما. {reason}',
      // few: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      few: 'تعذّر تغيير {count} صور في الصفحة نفسها: الأصول مغطاة ومحفوظة تحتها، والصور مرسومة فوقها. {reason}',
      // many: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      many: 'تعذّر تغيير {count} صورة في الصفحة نفسها: الأصول مغطاة ومحفوظة تحتها، والصور مرسومة فوقها. {reason}',
      // other: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      other:
        'تعذّر تغيير {count} صورة في الصفحة نفسها: الأصول مغطاة ومحفوظة تحتها، والصور مرسومة فوقها. {reason}',
    },
    overflow: {
      // zero: {count} edited lines are wider than their room and may overlap other content.
      zero: '{count} سطر معدَّل أعرض من مساحته وقد يتداخل مع محتوى آخر.',
      // one: {count} edited line is wider than its room and may overlap other content.
      one: 'سطر معدَّل واحد أعرض من مساحته وقد يتداخل مع محتوى آخر.',
      // two: {count} edited lines are wider than their room and may overlap other content.
      two: 'سطران معدَّلان أعرض من مساحتهما وقد يتداخلان مع محتوى آخر.',
      // few: {count} edited lines are wider than their room and may overlap other content.
      few: '{count} أسطر معدَّلة أعرض من مساحتها وقد تتداخل مع محتوى آخر.',
      // many: {count} edited lines are wider than their room and may overlap other content.
      many: '{count} سطرًا معدَّلًا أعرض من مساحتها وقد تتداخل مع محتوى آخر.',
      // other: {count} edited lines are wider than their room and may overlap other content.
      other: '{count} سطر معدَّل أعرض من مساحته وقد يتداخل مع محتوى آخر.',
    },
    // The saved PDF may differ from what you see. {problems}
    differs: 'قد يختلف ملف PDF المحفوظ عمّا تراه. {problems}',
    // And {count} more.
    more: 'و{count} أخرى.',
  },
  verify: {
    // Page {page}, {text}
    where: 'الصفحة {page}، {text}',
    // Page {page}, {text}, line {line}
    whereLine: 'الصفحة {page}، {text}، السطر {line}',
    // {where}: {message}
    problem: '{where}: {message}',
    // “{text}”
    quote: '«{text}»',
    // {n} pt
    points: '{n} pt',
    // this text is not in the exported PDF.
    missing: 'هذا النص غير موجود في ملف PDF المُصدَّر.',
    // the text starts {distance} from where it was placed ({across} across, {down} down).
    moved: 'يبدأ النص على بعد {distance} من الموضع الذي وُضع فيه ({across} أفقيًا، {down} رأسيًا).',
    // the size is {actual} instead of {expected}.
    size: 'الحجم هو {actual} بدلًا من {expected}.',
    // the font is {actual} instead of {expected}.
    font: 'الخط هو {actual} بدلًا من {expected}.',
    // the exported PDF could not be read back.
    unreadable: 'تعذّرت قراءة ملف PDF المُصدَّر مرة أخرى.',
    // Its layout could not be worked out.
    noLayout: 'تعذّر استنتاج تخطيطه.',
    // Right-to-left text is not checked yet.
    rtl: 'لا يُفحص النص من اليمين إلى اليسار بعد.',
    // The original font name is unknown, so the font is not checked.
    noFontName: 'اسم الخط الأصلي غير معروف، لذلك لا يُفحص الخط.',
    // The font name could not be read, so the font is not checked.
    fontUnread: 'تعذّرت قراءة اسم الخط، لذلك لا يُفحص الخط.',
  },
  signature: {
    // Add your signature
    title: 'أضف توقيعك',
    // Close
    close: 'إغلاق',
    // Signature Vault — saved in this browser
    vault: 'خزانة التوقيعات — محفوظة في هذا المتصفح',
    // Use saved signature {number}
    useSaved: 'استخدام التوقيع المحفوظ {number}',
    // Delete saved signature {number}
    deleteSaved: 'حذف التوقيع المحفوظ {number}',
    // Signature method
    method: 'طريقة التوقيع',
    // Draw
    draw: 'رسم',
    // Type
    type: 'كتابة',
    // Upload
    upload: 'رفع',
    // Ink colour
    inkGroup: 'لون الحبر',
    // Ink
    ink: 'الحبر',
    // Black
    inkBlack: 'أسود',
    // Blue
    inkBlue: 'أزرق',
    // Navy
    inkNavy: 'كحلي',
    // Signature drawing pad
    pad: 'لوحة رسم التوقيع',
    // Sign with your mouse, finger or pen.
    padHint: 'وقّع بالماوس أو بإصبعك أو بالقلم.',
    // Clear
    clear: 'مسح',
    // Your name
    yourName: 'اسمك',
    // Jane Doe
    namePlaceholder: 'Jane Doe',
    // Signature style
    style: 'نمط التوقيع',
    // Flowing
    styleFlowing: 'انسيابي',
    // Elegant
    styleElegant: 'أنيق',
    // Handwritten
    styleHandwritten: 'خط اليد',
    // Choose a photo or scan of your signature
    choosePhoto: 'اختر صورة فوتوغرافية أو مسحًا ضوئيًا لتوقيعك',
    // Uploaded signature
    uploaded: 'التوقيع المرفوع',
    // Choose another
    chooseAnother: 'اختيار آخر',
    // Choose image
    chooseImage: 'اختيار صورة',
    // Remove white background (applies to the next image you choose)
    removeBackground: 'إزالة الخلفية البيضاء (تنطبق على الصورة التالية التي تختارها)',
    // Save for next time (stored only in this browser)
    save: 'حفظ للمرة القادمة (يُخزَّن في هذا المتصفح فقط)',
    // Cancel
    cancel: 'إلغاء',
    // Use signature
    use: 'استخدام التوقيع',
    // This image could not be used. Try a PNG or JPG photo of your signature.
    imageUnusable: 'تعذّر استخدام هذه الصورة. جرّب صورة PNG أو JPG لتوقيعك.',
    // Draw your signature first.
    drawFirst: 'ارسم توقيعك أولًا.',
    // Type your name first.
    typeFirst: 'اكتب اسمك أولًا.',
    // Choose an image first.
    chooseFirst: 'اختر صورة أولًا.',
  },
  freeLimit: {
    // {left} of {limit} free downloads left today.
    left: 'تبقّى لك {left} من {limit} تنزيلات مجانية اليوم.',
    // Unlimited with Pro
    unlimited: 'غير محدود مع Pro',
    // You have used today’s {limit} free downloads
    title: 'لقد استخدمت التنزيلات المجانية الـ {limit} لهذا اليوم',
    // Your edits are saved in this browser, so nothing is lost. Get a 7-day pass or Pro to download them now, or come back tomorrow: free downloads start again at midnight UTC.
    body: 'تعديلاتك محفوظة في هذا المتصفح، فلا يضيع شيء. احصل على تذكرة 7 أيام أو Pro لتنزيلها الآن، أو عد غدًا: تتجدد التنزيلات المجانية عند منتصف الليل بتوقيت UTC.',
    // 7-day pass
    pass: 'تذكرة 7 أيام',
    // {price} once
    once: '{price} مرة واحدة',
    // Pro
    pro: 'Pro',
    // {price} / month
    perMonth: '{price} / شهر',
    // Plans open in a new tab. After paying, come back here and press Download again.
    after: 'تُفتح الخطط في علامة تبويب جديدة. بعد الدفع، عد إلى هنا واضغط تنزيل مرة أخرى.',
    // Not now
    later: 'ليس الآن',
    // Close
    close: 'إغلاق',
  },
};

export default editor;
