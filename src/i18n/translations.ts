import { LocaleCode } from '../types';

export const SUPPORTED_LOCALES: { code: LocaleCode; nativeName: string; englishName: string }[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'pt-BR', nativeName: 'Português (Brasil)', englishName: 'Brazilian Portuguese' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Simplified Chinese' },
];

export interface TranslationStrings {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    scanner: string;
    tools: string;
    viewer: string;
    documents: string;
    settings: string;
  };
  common: {
    open: string;
    save: string;
    cancel: string;
    delete: string;
    rename: string;
    close: string;
    download: string;
    export: string;
    apply: string;
    reset: string;
    search: string;
    loading: string;
    processing: string;
    back: string;
    next: string;
    previous: string;
    done: string;
    copy: string;
    copied: string;
    share: string;
    favorite: string;
    unfavorite: string;
    confirm: string;
    error: string;
    success: string;
    all: string;
    grid: string;
    list: string;
    lightTheme: string;
    darkTheme: string;
    installApp: string;
    offlineReady: string;
    offlineMode: string;
    noResults: string;
    savedToLibrary: string;
    downloaded: string;
    savedToLocation: string;
    sharedFile: string;
    downloadFailed: string;
    uploadFile: string;
    addFiles: string;
    pages: string;
    page: string;
    bytes: string;
    yes: string;
    no: string;
    undo: string;
    redo: string;
    duplicate: string;
    rotate: string;
    retake: string;
    clear: string;
    preview: string;
  };
  home: {
    headline: string;
    subtitle: string;
    shortcuts: {
      scanDoc: string;
      scanDocDesc: string;
      scanBook: string;
      scanBookDesc: string;
      scanPhoto: string;
      scanPhotoDesc: string;
      openPdf: string;
      openPdfDesc: string;
      allTools: string;
      allToolsDesc: string;
      recentDocs: string;
      recentDocsDesc: string;
    };
    recoveryBannerTitle: string;
    recoveryBannerDesc: string;
    restoreSession: string;
    discardSession: string;
    recentHeading: string;
    emptyRecent: string;
    viewAll: string;
    privacyNote: string;
  };
  scanner: {
    titleDoc: string;
    titleBook: string;
    titlePhoto: string;
    modeSingle: string;
    modeTwoPage: string;
    modeManual: string;
    modeBatch: string;
    startCamera: string;
    stopCamera: string;
    capture: string;
    autoCapture: string;
    flashOn: string;
    flashOff: string;
    switchCamera: string;
    importImages: string;
    cameraPermissionTitle: string;
    cameraPermissionDesc: string;
    cameraUnavailable: string;
    cameraRestarted: string;
    autoDetectEdges: string;
    autoDetectSpine: string;
    splitSpread: string;
    splitSpreadSuccess: string;
    cropCornersHint: string;
    spineLineHint: string;
    filters: {
      original: string;
      color: string;
      enhancedColor: string;
      magicColor: string;
      shadowRemoval: string;
      grayscale: string;
      bw: string;
      document: string;
    };
    applyToAll: string;
    adjustments: {
      brightness: string;
      contrast: string;
      saturation: string;
      sharpness: string;
      warmth: string;
      shadowRemoval: string;
      dewarp: string;
      autoRestore: string;
    };
    beforeAfter: string;
    before: string;
    after: string;
    runOcr: string;
    ocrAllPages: string;
    ocrRunning: string;
    ocrResult: string;
    ocrOfflineNotice: string;
    liveEdgesDetected: string;
    dragToReorder: string;
    noPagesYet: string;
    noPagesHint: string;
    moveLeft: string;
    moveRight: string;
    deletePageTitle: string;
    deletePageDesc: string;
    exportTitle: string;
    format: string;
    pageSize: string;
    orientation: string;
    quality: string;
    resolution: string;
    compression: string;
    resLow: string;
    resMedium: string;
    resHigh: string;
    compMaximum: string;
    compBalanced: string;
    compHigh: string;
    estimatedSize: string;
    fileName: string;
    searchableOcr: string;
    saveToLibrary: string;
    downloadNow: string;
    autoSavedHint: string;
    newSession: string;
    discardSessionTitle: string;
    discardSessionDesc: string;
    capturedCount: string;
    zoomControl: string;
    exposureControl: string;
    reprocessAll: string;
    restoreOriginal: string;
    editCrop: string;
    doneCrop: string;
    keyboardHint: string;
  };
  tools: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    categories: {
      all: string;
      editing: string;
      optimization: string;
      security: string;
      conversion: string;
    };
    selectPdfFirst: string;
    useLibraryDoc: string;
    runTool: string;
    processingDone: string;
    outputReady: string;
    items: Record<string, { name: string; desc: string }>;
    params: {
      pageRange: string;
      pageRangeHint: string;
      rotationAngle: string;
      watermarkText: string;
      watermarkOpacity: string;
      position: string;
      startNumber: string;
      fontSize: string;
      password: string;
      confirmPassword: string;
      vaultNotice: string;
      unlockNotice: string;
      title: string;
      author: string;
      subject: string;
      keywords: string;
      imageFormat: string;
      dpiScale: string;
      signatureDraw: string;
      signatureType: string;
      signatureClear: string;
      signaturePage: string;
      compareSecondPdf: string;
      bookmarkTitle: string;
      bookmarkPage: string;
      addBookmark: string;
      compressionLevel: string;
      low: string;
      medium: string;
      high: string;
      extractedText: string;
      noImagesFound: string;
      diffSummary: string;
      pagesSelected: string;
      moveUp: string;
      moveDown: string;
    };
  };
  viewer: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    openLocalPdf: string;
    searchPlaceholder: string;
    matches: string;
    zoomIn: string;
    zoomOut: string;
    fitWidth: string;
    print: string;
    bookmarks: string;
    addBookmarkHere: string;
    noBookmarks: string;
    passwordRequired: string;
    enterPassword: string;
    wrongPassword: string;
    pageOf: string;
  };
  documents: {
    title: string;
    subtitle: string;
    newFolder: string;
    folderNamePlaceholder: string;
    rootFolder: string;
    allDocuments: string;
    favoritesOnly: string;
    recentScans: string;
    recentFiles: string;
    findDuplicates: string;
    duplicatesFound: string;
    noDuplicates: string;
    sortBy: string;
    sortName: string;
    sortDate: string;
    sortSize: string;
    sortRecent: string;
    tags: string;
    allTags: string;
    editTags: string;
    tagPlaceholder: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    renameTitle: string;
    deleteTitle: string;
    deleteDesc: string;
    deleteFolderTitle: string;
    deleteFolderDesc: string;
    nameCol: string;
    typeCol: string;
    sizeCol: string;
    updatedCol: string;
    actionsCol: string;
    openInViewer: string;
    moveToFolder: string;
    noFolder: string;
  };
  settings: {
    title: string;
    subtitle: string;
    language: string;
    languageDesc: string;
    appearance: string;
    appearanceDesc: string;
    defaultScan: string;
    defaultPageSize: string;
    defaultQuality: string;
    defaultFilter: string;
    storageTitle: string;
    storageDesc: string;
    clearAllData: string;
    clearAllDataTitle: string;
    clearAllDataDesc: string;
    privacyTitle: string;
    privacyDesc: string;
    installTitle: string;
    installDesc: string;
    iosInstallGuide: string;
    aboutTitle: string;
    aboutDesc: string;
    connectTitle: string;
    connectSubtitle: string;
    connectInstagram: string;
    connectEmail: string;
    connectGitHub: string;
  };
  compressStudio: {
    title: string;
    subtitle: string;
    dropHint: string;
    supportedFormats: string;
    targetSizeTitle: string;
    targetSizeHint: string;
    customTarget: string;
    noTarget: string;
    qualityTitle: string;
    presetLow: string;
    presetMedium: string;
    presetHigh: string;
    compressBtn: string;
    compressing: string;
    originalLabel: string;
    compressedLabel: string;
    reductionLabel: string;
    savedLabel: string;
    targetHit: string;
    targetMissed: string;
    alreadyUnderTarget: string;
    alreadyOptimal: string;
    textRasterizedNote: string;
    pngQuantizedNote: string;
    resizedNote: string;
    methodLosslessPdf: string;
    methodAdaptivePdf: string;
    methodLosslessPng: string;
    methodQuantizedPng: string;
    methodLossyImage: string;
    methodOriginalKept: string;
    previewTitle: string;
    invalidFile: string;
    webpUnsupported: string;
    saveToLibrary: string;
    changeFile: string;
    dimensionsLabel: string;
  };
  convertStudio: {
    title: string;
    subtitle: string;
    stepSelect: string;
    stepUpload: string;
    stepOptions: string;
    stepResult: string;
    groupPdf: string;
    groupImage: string;
    dropHint: string;
    addMoreImages: string;
    convertBtn: string;
    converting: string;
    qualityLabel: string;
    backgroundLabel: string;
    renderScaleLabel: string;
    pptxModeLabel: string;
    pptxEditable: string;
    pptxImage: string;
    pdfPageSizeLabel: string;
    pageSizeFit: string;
    pageSizeA4: string;
    pageSizeLetter: string;
    resizeLabel: string;
    resizeOriginal: string;
    modeEditable: string;
    modeMixed: string;
    modeImagePages: string;
    warnScannedEmbedded: string;
    warnNoTableText: string;
    warnComplexLayout: string;
    downloadAllZip: string;
    downloadFile: string;
    previewTitle: string;
    wrongPdf: string;
    wrongJpg: string;
    wrongPng: string;
    wrongWebp: string;
    wrongImage: string;
    webpUnsupported: string;
    saveToLibrary: string;
    clearFiles: string;
    items: Record<
      | 'pdf-to-docx'
      | 'pdf-to-xlsx'
      | 'pdf-to-pptx'
      | 'pdf-to-jpg'
      | 'pdf-to-png'
      | 'jpg-to-png'
      | 'png-to-jpg'
      | 'jpg-to-webp'
      | 'png-to-webp'
      | 'webp-to-jpg'
      | 'webp-to-png'
      | 'image-to-pdf',
      { name: string; desc: string }
    >;
  };
  toolsHub: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    clearSearch: string;
    allCategory: string;
    favoritesTitle: string;
    favoritesEmpty: string;
    recentTitle: string;
    recentEmpty: string;
    addFavorite: string;
    removeFavorite: string;
    backToHub: string;
    resultsCount: string;
    offlineCatalogNote: string;
    onlineCatalogNote: string;
    onlineOnlyTag: string;
    offlineBlockedTitle: string;
    offlineBlockedDesc: string;
    backToOfflineTools: string;
    categories: {
      compress: string;
      convert: string;
      pdf: string;
      image: string;
      'scan-create': string;
      'view-manage': string;
    };
    items: {
      'pdf-compress': { name: string; desc: string };
      'image-compress': { name: string; desc: string };
      settings: { desc: string };
    };
  };
}

const en: TranslationStrings = {
  appName: 'Cutify',
  tagline: 'Offline PDF toolkit & document scanner',
  nav: {
    home: 'Home',
    scanner: 'Scanner',
    tools: 'All Tools',
    viewer: 'PDF Viewer',
    documents: 'Documents',
    settings: 'Settings',
  },
  common: {
    open: 'Open',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    rename: 'Rename',
    close: 'Close',
    download: 'Download',
    export: 'Export',
    apply: 'Apply',
    reset: 'Reset',
    search: 'Search',
    loading: 'Loading...',
    processing: 'Processing...',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    done: 'Done',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share',
    favorite: 'Add to favourites',
    unfavorite: 'Remove from favourites',
    confirm: 'Confirm',
    error: 'Something went wrong',
    success: 'Completed',
    all: 'All',
    grid: 'Grid',
    list: 'List',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    installApp: 'Install App',
    offlineReady: 'Offline ready',
    offlineMode: 'Offline mode — all processing stays on your device.',
    noResults: 'No matching items found.',
    savedToLibrary: 'Saved to Documents library.',
    downloaded: 'Downloaded',
    savedToLocation: 'Saved to',
    sharedFile: 'Ready to share',
    downloadFailed: 'Could not save file. Please try again.',
    uploadFile: 'Upload file',
    addFiles: 'Add files',
    pages: 'pages',
    page: 'Page',
    bytes: 'B',
    yes: 'Yes',
    no: 'No',
    undo: 'Undo',
    redo: 'Redo',
    duplicate: 'Duplicate',
    rotate: 'Rotate',
    retake: 'Retake',
    clear: 'Clear',
    preview: 'Preview',
  },
  home: {
    headline: 'Scan, restore, and edit PDFs privately.',
    subtitle: 'Everything runs directly on your device with zero uploads, instant session recovery, and 39 built-in PDF tools.',
    shortcuts: {
      scanDoc: 'Scan Document',
      scanDocDesc: 'Auto-crop, perspective correction & shadow cleanup',
      scanBook: 'Scan Book',
      scanBookDesc: 'Two-page spread detection & center spine splitting',
      scanPhoto: 'Scan Photo',
      scanPhotoDesc: 'High-res digitization, color enhancement & restoration',
      openPdf: 'Open PDF',
      openPdfDesc: 'View, search text, zoom, bookmark & print',
      allTools: 'All PDF Tools',
      allToolsDesc: '39 editing, optimization, security & conversion tools',
      recentDocs: 'Recent Documents',
      recentDocsDesc: 'Browse folders, favourites, OCR text & duplicates',
    },
    recoveryBannerTitle: 'Unfinished scan session found',
    recoveryBannerDesc: 'Your previously captured pages were saved safely to local storage.',
    restoreSession: 'Restore Session',
    discardSession: 'Discard',
    recentHeading: 'Recent Documents',
    emptyRecent: 'No documents saved yet. Scan a page or upload a PDF to get started.',
    viewAll: 'View all documents',
    privacyNote: '100% offline processing · No account required · Files stay in local browser storage',
  },
  scanner: {
    titleDoc: 'Document Scanner',
    titleBook: 'Book Scanner',
    titlePhoto: 'Photo Scanner',
    modeSingle: 'Single Page',
    modeTwoPage: 'Two-Page Spread',
    modeManual: 'Manual',
    modeBatch: 'Batch',
    startCamera: 'Open Camera',
    stopCamera: 'Close Camera',
    capture: 'Capture',
    autoCapture: 'Auto-capture',
    flashOn: 'Flash On',
    flashOff: 'Flash Off',
    switchCamera: 'Switch Camera',
    importImages: 'Import Images',
    cameraPermissionTitle: 'Camera access needed',
    cameraPermissionDesc: 'Allow camera permission to scan live, or import photos/documents from your device.',
    cameraUnavailable: 'No live camera detected on this device. You can import images from your device instead.',
    cameraRestarted: 'Camera session resumed with all saved pages intact.',
    autoDetectEdges: 'Auto-Detect Edges',
    autoDetectSpine: 'Auto-Detect Spine',
    splitSpread: 'Split Left & Right',
    splitSpreadSuccess: 'Book spread split into separate left and right pages.',
    cropCornersHint: 'Drag the 4 corner handles to refine the page boundary.',
    spineLineHint: 'Drag the dashed center line to match the book spine gutter.',
    filters: {
      original: 'Original',
      color: 'Color',
      enhancedColor: 'Enhanced',
      magicColor: 'Magic Color',
      shadowRemoval: 'Shadow Removal',
      grayscale: 'Grayscale',
      bw: 'Black & White',
      document: 'Document',
    },
    applyToAll: 'Apply to All Pages',
    adjustments: {
      brightness: 'Brightness',
      contrast: 'Contrast',
      saturation: 'Saturation',
      sharpness: 'Sharpness',
      warmth: 'Warmth',
      shadowRemoval: 'Shadow Cleanup',
      dewarp: 'Curved Page Flatten',
      autoRestore: 'Auto Photo Restore',
    },
    beforeAfter: 'Before / After',
    before: 'Original',
    after: 'Processed',
    runOcr: 'Extract Text (OCR)',
    ocrAllPages: 'OCR All Pages',
    ocrRunning: 'Recognizing text...',
    ocrResult: 'Recognized Text',
    ocrOfflineNotice: 'OCR requires cached language data the first time it runs. If you are offline without cached models, recognition may not complete.',
    liveEdgesDetected: 'Page boundary detected',
    dragToReorder: 'Drag thumbnails to reorder pages',
    noPagesYet: 'No pages captured yet',
    noPagesHint: 'Start the camera or import images from your device to begin scanning.',
    moveLeft: 'Move earlier',
    moveRight: 'Move later',
    deletePageTitle: 'Delete scanned page?',
    deletePageDesc: 'This removes the selected page from the current scan session.',
    exportTitle: 'Export Scan',
    format: 'Format',
    pageSize: 'PDF Page Size',
    orientation: 'Orientation',
    quality: 'Image Quality',
    resolution: 'Resolution (DPI)',
    compression: 'Compression',
    resLow: '150 DPI (Compact)',
    resMedium: '200 DPI (Balanced)',
    resHigh: '300 DPI (Print)',
    compMaximum: 'Small File',
    compBalanced: 'Balanced',
    compHigh: 'High Quality',
    estimatedSize: 'Estimated size',
    fileName: 'File Name',
    searchableOcr: 'Embed extracted OCR text layer (if extracted)',
    saveToLibrary: 'Save to Library',
    downloadNow: 'Download',
    autoSavedHint: 'Every captured page is immediately saved to local storage for recovery.',
    newSession: 'New Session',
    discardSessionTitle: 'Clear current scan session?',
    discardSessionDesc: 'All unsaved pages in this session will be removed from local recovery storage.',
    capturedCount: 'pages in session',
    zoomControl: 'Zoom',
    exposureControl: 'Exposure',
    reprocessAll: 'Reprocess All',
    restoreOriginal: 'Reset Adjustments',
    editCrop: 'Adjust Crop',
    doneCrop: 'Apply Crop',
    keyboardHint: 'Shortcuts: Ctrl+Z Undo · Ctrl+Y Redo · ←/→ Switch page · Space Capture',
  },
  tools: {
    title: 'All PDF Tools',
    subtitle: '24 offline utilities across editing, optimization, security, and conversion.',
    searchPlaceholder: 'Search PDF tools...',
    categories: {
      all: 'All (24)',
      editing: 'Editing (10)',
      optimization: 'Optimization (4)',
      security: 'Security (3)',
      conversion: 'Conversion (7)',
    },
    selectPdfFirst: 'Upload a PDF or choose one from your Documents library.',
    useLibraryDoc: 'Choose from Library',
    runTool: 'Process File',
    processingDone: 'Processing complete',
    outputReady: 'Output is ready to download or save.',
    items: {
      merge: { name: 'Merge PDF', desc: 'Combine multiple PDFs into a single document.' },
      split: { name: 'Split PDF', desc: 'Extract a page range into a new PDF file.' },
      'delete-pages': { name: 'Delete Pages', desc: 'Select and remove unwanted pages.' },
      'rearrange-pages': { name: 'Rearrange Pages', desc: 'Reorder pages in any sequence.' },
      'rotate-pages': { name: 'Rotate Pages', desc: 'Rotate individual or all pages by 90°, 180°, or 270°.' },
      signature: { name: 'Digital Signature', desc: 'Draw or type a signature and stamp it onto any page.' },
      watermark: { name: 'Watermark', desc: 'Add translucent diagonal text across every page.' },
      'page-numbers': { name: 'Page Numbers', desc: 'Insert formatted page numbering in header or footer.' },
      bookmarks: { name: 'Bookmarks', desc: 'Create, organize, and export PDF table-of-contents bookmarks.' },
      compress: { name: 'Compress', desc: 'Shrink PDF, JPG, PNG, and WebP files with target-size control.' },
      grayscale: { name: 'Grayscale', desc: 'Convert every page to crisp monochrome grayscale.' },
      repair: { name: 'Repair PDF', desc: 'Rebuild document cross-reference tables and streams.' },
      compare: { name: 'Compare PDF', desc: 'Side-by-side visual and text diff of two PDF documents.' },
      protect: { name: 'Protect PDF', desc: 'Encrypt your PDF inside a local AES-256 password vault.' },
      unlock: { name: 'Unlock PDF', desc: 'Decrypt an AES-256 vault or open a password PDF.' },
      metadata: { name: 'Metadata Editor', desc: 'Inspect and update title, author, subject, and keywords.' },
      convert: { name: 'Convert', desc: 'Convert PDFs to Word, Excel, PowerPoint, JPG, PNG, and between image formats.' },
      'pdf-to-image': { name: 'PDF to Image', desc: 'Render pages as crisp JPG or PNG images.' },
      'image-to-pdf': { name: 'Image to PDF', desc: 'Bundle one or more images into a clean PDF.' },
      'pdf-to-zip': { name: 'PDF to ZIP', desc: 'Export every rendered PDF page bundled in a ZIP archive.' },
      'extract-images': { name: 'Extract Images', desc: 'Extract embedded raster images or high-res page snapshots.' },
      'pdf-to-text': { name: 'PDF to Text', desc: 'Extract searchable plain text from every page.' },
      'pdf-redact-crop': { name: 'PDF Redact & Crop', desc: 'Blackout sensitive text regions or trim page margins offline.' },
      'image-editor': { name: 'Image Resize & Crop', desc: 'Crop, resize, rotate, flip, and blur sensitive areas offline.' },
    },
    params: {
      pageRange: 'Page Range',
      pageRangeHint: 'e.g. 1-3, 5',
      rotationAngle: 'Rotation Angle',
      watermarkText: 'Watermark Text',
      watermarkOpacity: 'Opacity',
      position: 'Position',
      startNumber: 'Start Number',
      fontSize: 'Font Size',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      vaultNotice: 'Uses real Web Crypto AES-256-GCM encryption saved as a .pkvault container that unlocks directly inside Cutify.',
      unlockNotice: 'Supports Cutify .pkvault AES-256 containers and password-protected PDF files.',
      title: 'Title',
      author: 'Author',
      subject: 'Subject',
      keywords: 'Keywords',
      imageFormat: 'Image Format',
      dpiScale: 'Render Scale',
      signatureDraw: 'Draw',
      signatureType: 'Type',
      signatureClear: 'Clear',
      signaturePage: 'Target Page',
      compareSecondPdf: 'Second PDF to compare',
      bookmarkTitle: 'Bookmark Title',
      bookmarkPage: 'Page Number',
      addBookmark: 'Add Bookmark',
      compressionLevel: 'Compression Level',
      low: 'Light (High Quality)',
      medium: 'Balanced',
      high: 'Strong (Smallest)',
      extractedText: 'Extracted Text',
      noImagesFound: 'No separate embedded image objects found; rendered page previews are available.',
      diffSummary: 'Difference Summary',
      pagesSelected: 'pages selected',
      moveUp: 'Move up',
      moveDown: 'Move down',
    },
  },
  viewer: {
    title: 'PDF Viewer',
    emptyTitle: 'Open a PDF to read',
    emptyDesc: 'Select a PDF from your device or open a saved document from your library.',
    openLocalPdf: 'Open Local PDF',
    searchPlaceholder: 'Search text in PDF...',
    matches: 'matches',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fitWidth: 'Fit',
    print: 'Print',
    bookmarks: 'Bookmarks',
    addBookmarkHere: 'Bookmark this page',
    noBookmarks: 'No bookmarks yet.',
    passwordRequired: 'This PDF is password protected.',
    enterPassword: 'Enter password',
    wrongPassword: 'Incorrect password. Please try again.',
    pageOf: 'of',
  },
  documents: {
    title: 'Documents',
    subtitle: 'Organize scans, photos, and PDFs locally in folders.',
    newFolder: 'New Folder',
    folderNamePlaceholder: 'Folder name',
    rootFolder: 'All Files',
    allDocuments: 'All Documents',
    favoritesOnly: 'Favourites',
    recentScans: 'Recent Scans',
    recentFiles: 'Recent',
    findDuplicates: 'Check Duplicates',
    duplicatesFound: 'duplicate group(s) found',
    noDuplicates: 'No duplicate files detected.',
    sortBy: 'Sort',
    sortName: 'Name',
    sortDate: 'Date',
    sortSize: 'Size',
    sortRecent: 'Recent',
    tags: 'Tags',
    allTags: 'All Tags',
    editTags: 'Edit Tags',
    tagPlaceholder: 'Comma-separated tags (e.g. Receipt, Work)',
    searchPlaceholder: 'Search name, tags or extracted text...',
    emptyTitle: 'No documents here',
    emptyDesc: 'Scan a document, run a PDF tool, or upload files to populate your library.',
    renameTitle: 'Rename document',
    deleteTitle: 'Delete document?',
    deleteDesc: 'This permanently removes the file from local browser storage.',
    deleteFolderTitle: 'Delete folder?',
    deleteFolderDesc: 'Files inside this folder will be moved back to All Files.',
    nameCol: 'Name',
    typeCol: 'Type',
    sizeCol: 'Size',
    updatedCol: 'Modified',
    actionsCol: 'Actions',
    openInViewer: 'Open',
    moveToFolder: 'Move to folder',
    noFolder: 'None (Root)',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Language, appearance, scanner defaults, and local storage.',
    language: 'Language',
    languageDesc: 'Choose interface language. Defaults automatically to your system language.',
    appearance: 'Appearance',
    appearanceDesc: 'Switch between clean paper light mode and graphite dark mode.',
    defaultScan: 'Scanner Defaults',
    defaultPageSize: 'Default PDF Page Size',
    defaultQuality: 'Default Export Quality',
    defaultFilter: 'Default Scan Filter',
    storageTitle: 'Local Storage & Recovery',
    storageDesc: 'All scanned pages, PDFs, folders, and recovery sessions live strictly inside this browser’s IndexedDB.',
    clearAllData: 'Clear All Local Data',
    clearAllDataTitle: 'Erase all local documents and scan sessions?',
    clearAllDataDesc: 'This deletes every saved document, folder, and scan recovery session in this browser.',
    privacyTitle: 'Offline Privacy Guarantee',
    privacyDesc: 'Cutify processes PDFs, images, and crops entirely inside your device. Nothing is uploaded to external servers and no account is required.',
    installTitle: 'Install Cutify',
    installDesc: 'Install as a standalone offline app on your home screen or desktop.',
    iosInstallGuide: 'On iPhone/iPad: tap Share in Safari, then choose Add to Home Screen.',
    aboutTitle: 'About This Build',
    aboutDesc: 'Web/PWA edition of Cutify implementing offline PDF tooling, Book & Photo scanning, automatic edge/spine detection, IndexedDB session recovery, and 10 localized languages. License: GPL-3.0-or-later compatible concepts.',
    connectTitle: 'Connect with Us',
    connectSubtitle: 'Questions, feedback or suggestions? Reach out to us.',
    connectInstagram: 'Instagram',
    connectEmail: 'Email',
    connectGitHub: 'GitHub',
  },
  compressStudio: {
    title: 'Compress',
    subtitle: 'Reduce PDF, JPG, PNG, and WebP file sizes offline with target-size control.',
    dropHint: 'Tap to choose or drag and drop a PDF or image here',
    supportedFormats: 'Supports PDF, JPG / JPEG, PNG, and WebP',
    targetSizeTitle: 'Target File Size (Optional Goal)',
    targetSizeHint: 'Pick a preset or enter a custom target. A target is a goal — if unreachable without hurting readability, Cutify returns the closest result.',
    customTarget: 'Custom target',
    noTarget: 'Quality only',
    qualityTitle: 'Compression Quality',
    presetLow: 'Low (Smallest)',
    presetMedium: 'Medium (Balanced)',
    presetHigh: 'High (Sharpest)',
    compressBtn: 'Compress File',
    compressing: 'Compressing...',
    originalLabel: 'Original',
    compressedLabel: 'Compressed',
    reductionLabel: 'Size reduction',
    savedLabel: 'Saved',
    targetHit: 'Target file size reached.',
    targetMissed: 'Could not reach the exact target without unacceptable quality loss. Here is the closest readable result.',
    alreadyUnderTarget: 'This file is already smaller than your selected target size.',
    alreadyOptimal: 'This file is already well optimized — kept the original to avoid enlarging or degrading it.',
    textRasterizedNote: 'Pages were rasterized to meet size savings while preserving exact page dimensions and orientation.',
    pngQuantizedNote: 'PNG used adaptive color-palette quantization to approach your target size while staying a .png file.',
    resizedNote: 'Image resolution was scaled proportionally to approach the requested target size.',
    methodLosslessPdf: 'Lossless PDF structure optimization (text preserved)',
    methodAdaptivePdf: 'Adaptive PDF page optimization',
    methodLosslessPng: 'Lossless PNG optimization',
    methodQuantizedPng: 'Palette-quantized PNG optimization',
    methodLossyImage: 'Quality-tuned image encoding',
    methodOriginalKept: 'Original file preserved',
    previewTitle: 'Compressed Preview',
    invalidFile: 'Unsupported file type. Please choose a PDF, JPG, PNG, or WebP file.',
    webpUnsupported: 'WebP encoding is not supported by this browser/WebView.',
    saveToLibrary: 'Save to Library',
    changeFile: 'Change File',
    dimensionsLabel: 'Dimensions',
  },
  convertStudio: {
    title: 'Convert',
    subtitle: 'Convert PDFs to Office documents or images, and convert between image formats offline.',
    stepSelect: '1. Choose Conversion',
    stepUpload: '2. Upload Source File',
    stepOptions: '3. Conversion Options',
    stepResult: '4. Converted Output',
    groupPdf: 'PDF Conversions',
    groupImage: 'Image Conversions',
    dropHint: 'Tap to choose or drag and drop your source file',
    addMoreImages: 'Add more images',
    convertBtn: 'Convert File',
    converting: 'Converting...',
    qualityLabel: 'Output Quality',
    backgroundLabel: 'Background Fill (for transparent areas)',
    renderScaleLabel: 'Render Resolution',
    pptxModeLabel: 'Slide Reconstruction Mode',
    pptxEditable: 'Editable text boxes',
    pptxImage: 'Exact layout (image slides)',
    pdfPageSizeLabel: 'PDF Page Size',
    pageSizeFit: 'Fit Image',
    pageSizeA4: 'A4',
    pageSizeLetter: 'Letter',
    resizeLabel: 'Max Dimension (optional)',
    resizeOriginal: 'Keep original dimensions',
    modeEditable: 'Editable content reconstructed from PDF text',
    modeMixed: 'Mixed (editable text + embedded scanned pages)',
    modeImagePages: 'Scanned/image pages embedded to preserve layout',
    warnScannedEmbedded: 'One or more pages had no selectable text (scanned PDF), so they were embedded as crisp images to preserve layout.',
    warnNoTableText: 'No selectable text or table cells were found in this PDF. It appears to be scanned — try OCR or PDF to JPG/PNG instead.',
    warnComplexLayout: 'Generated completely offline from PDF text coordinates. Complex multi-column designs or embedded graphics may need minor formatting tweaks.',
    downloadAllZip: 'Download All (ZIP)',
    downloadFile: 'Download',
    previewTitle: 'Preview',
    wrongPdf: 'Please upload a valid PDF (.pdf) file for this conversion.',
    wrongJpg: 'Please upload a JPG / JPEG image for this conversion.',
    wrongPng: 'Please upload a PNG (.png) image for this conversion.',
    wrongWebp: 'Please upload a WebP (.webp) image for this conversion.',
    wrongImage: 'Please upload JPG, PNG, or WebP image files.',
    webpUnsupported: 'WebP encoding is not supported by this browser/WebView.',
    saveToLibrary: 'Save to Library',
    clearFiles: 'Clear',
    items: {
      'pdf-to-docx': { name: 'PDF to Word', desc: 'Editable .docx preserving headings, paragraphs, and page breaks.' },
      'pdf-to-xlsx': { name: 'PDF to Excel', desc: 'Extract aligned rows and columns into .xlsx spreadsheet cells.' },
      'pdf-to-pptx': { name: 'PDF to PowerPoint', desc: 'Create .pptx slides with editable text or exact-layout snapshots.' },
      'pdf-to-jpg': { name: 'PDF to JPG', desc: 'Render every PDF page separately as JPG images.' },
      'pdf-to-png': { name: 'PDF to PNG', desc: 'Render every PDF page separately as crisp PNG images.' },
      'jpg-to-png': { name: 'JPG to PNG', desc: 'Convert JPEG images to lossless PNG format.' },
      'png-to-jpg': { name: 'PNG to JPG', desc: 'Convert PNG images to JPG with custom background fill.' },
      'jpg-to-webp': { name: 'JPG to WebP', desc: 'Convert JPEG images to modern compact WebP.' },
      'png-to-webp': { name: 'PNG to WebP', desc: 'Convert PNG images to WebP while preserving transparency.' },
      'webp-to-jpg': { name: 'WebP to JPG', desc: 'Convert WebP images to widely compatible JPG.' },
      'webp-to-png': { name: 'WebP to PNG', desc: 'Convert WebP images to lossless PNG.' },
      'image-to-pdf': { name: 'Image to PDF', desc: 'Combine one or more JPG, PNG, or WebP images into a PDF.' },
    },
  },
  toolsHub: {
    title: 'All Tools',
    subtitle: 'Every PDF, image, compression, conversion, scanning, and viewing tool in one place.',
    searchPlaceholder: 'Search all tools (e.g. Compress, Word, JPG, Merge, Scanner)...',
    clearSearch: 'Clear search',
    allCategory: 'All',
    favoritesTitle: 'Favourite Tools',
    favoritesEmpty: 'Tap the star icon on any tool to pin it here for quick access.',
    recentTitle: 'Recently Used',
    recentEmpty: 'Tools you open will appear here automatically.',
    addFavorite: 'Add to favourites',
    removeFavorite: 'Remove from favourites',
    backToHub: 'All Tools',
    resultsCount: 'tools',
    offlineCatalogNote: 'offline tools ready · Online-only tools appear when connected',
    onlineCatalogNote: 'offline tools ready',
    onlineOnlyTag: 'Online',
    offlineBlockedTitle: 'This feature requires an internet connection',
    offlineBlockedDesc: 'Reconnect to use online-only features, or return to Cutify’s offline tools.',
    backToOfflineTools: 'Back to Offline Tools',
    categories: {
      compress: 'Compress',
      convert: 'Convert',
      pdf: 'PDF Tools',
      image: 'Image Tools',
      'scan-create': 'Scan & Create',
      'view-manage': 'View & Manage',
    },
    items: {
      'pdf-compress': {
        name: 'PDF Compress',
        desc: 'Reduce PDF file size offline with quality presets or a target KB/MB goal.',
      },
      'image-compress': {
        name: 'Image Compress',
        desc: 'Optimize JPG, JPEG, PNG, and WebP images with target size and preview.',
      },
      settings: {
        desc: 'Language, light/dark theme, scanner defaults, storage, and contact options.',
      },
    },
  },
};

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

const ta: TranslationStrings = {
  appName: 'Cutify',
  tagline: 'ஆஃப்லைன் PDF கருவிகள் & ஆவண ஸ்கேனர்',
  nav: {
    home: 'முகப்பு',
    scanner: 'ஸ்கேனர்',
    tools: 'கருவிகள்',
    viewer: 'காட்சி',
    documents: 'கோப்புகள்',
    settings: 'அமைப்பு',
  },
  common: {
    open: 'திற',
    save: 'சேமி',
    cancel: 'ரத்து செய்',
    delete: 'நீக்கு',
    rename: 'பெயர் மாற்று',
    close: 'மூடு',
    download: 'பதிவிறக்கு',
    export: 'ஏற்றுமதி',
    apply: 'பயன்படுத்து',
    reset: 'மீட்டமை',
    search: 'தேடு',
    loading: 'ஏற்றப்படுகிறது...',
    processing: 'செயலாக்கப்படுகிறது...',
    back: 'பின்செல்',
    next: 'அடுத்து',
    previous: 'முந்தைய',
    done: 'முடிந்தது',
    copy: 'நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    share: 'பகிர்',
    favorite: 'பிடித்தவையில் சேர்',
    unfavorite: 'பிடித்தவையிலிருந்து நீக்கு',
    confirm: 'உறுதிப்படுத்து',
    error: 'ஏதோ தவறு நேர்ந்துவிட்டது',
    success: 'வெற்றிகரமாக முடிந்தது',
    all: 'அனைத்தும்',
    grid: 'கட்டம்',
    list: 'பட்டியல்',
    lightTheme: 'வெளிச்சம்',
    darkTheme: 'இருள்',
    installApp: 'செயலியை நிறுவு',
    offlineReady: 'ஆஃப்லைனில் தயார்',
    offlineMode: 'ஆஃப்லைன் முறை — அனைத்துச் செயல்களும் உங்கள் சாதனத்திலேயே நடக்கின்றன.',
    noResults: 'பொருத்தமான முடிவுகள் இல்லை.',
    savedToLibrary: 'ஆவண நூலகத்தில் சேமிக்கப்பட்டது.',
    downloaded: 'பதிவிறக்கப்பட்டது',
    savedToLocation: 'சேமிக்கப்பட்ட இடம்:',
    sharedFile: 'பகிரத் தயாராக உள்ளது:',
    downloadFailed: 'கோப்பைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    uploadFile: 'கோப்பை பதிவேற்று',
    addFiles: 'கோப்புகளைச் சேர்',
    pages: 'பக்கங்கள்',
    page: 'பக்கம்',
    bytes: 'பைட்',
    yes: 'ஆம்',
    no: 'இல்லை',
    undo: 'செயல்தவிர்',
    redo: 'மீண்டும் செய்',
    duplicate: 'நகலெடு',
    rotate: 'சுழற்று',
    retake: 'மீண்டும் எடு',
    clear: 'அழி',
    preview: 'முன்னோட்டம்',
  },
  home: {
    headline: 'PDF கோப்புகளை பாதுகாப்பாக ஸ்கேன், மேம்படுத்தல் & திருத்தம் செய்யுங்கள்.',
    subtitle: 'அனைத்தும் உங்கள் சாதனத்திலேயே ஆஃப்லைனில் இயங்கும் — பதிவேற்றம் இல்லை, உடனடி அமர்வு மீட்பு மற்றும் 39 PDF கருவிகள்.',
    shortcuts: {
      scanDoc: 'ஆவணம் ஸ்கேன்',
      scanDocDesc: 'தானியங்கி வெட்டு, சாய்வு திருத்தம் & நிழல் நீக்கம்',
      scanBook: 'புத்தகம் ஸ்கேன்',
      scanBookDesc: 'இரட்டைப் பக்க கண்டறிதல் & நடுப்பகுதி பிரிப்பு',
      scanPhoto: 'புகைப்படம் ஸ்கேன்',
      scanPhotoDesc: 'உயர் தெளிவு, நிற மேம்பாடு & புகைப்பட சீரமைப்பு',
      openPdf: 'PDF திற',
      openPdfDesc: 'படிக்க, உரை தேட, பெரிதாக்க, புக்மார்க் & அச்சிட',
      allTools: 'அனைத்து PDF கருவிகள்',
      allToolsDesc: '39 திருத்தம், சுருக்கம், பாதுகாப்பு & மாற்றுக் கருவிகள்',
      recentDocs: 'சமீபத்திய ஆவணங்கள்',
      recentDocsDesc: 'கோப்புறைகள், பிடித்தவை, OCR உரை & நகல்கள்',
    },
    recoveryBannerTitle: 'முடிவடையாத ஸ்கேன் அமர்வு கண்டறியப்பட்டது',
    recoveryBannerDesc: 'நீங்கள் முன்பு ஸ்கேன் செய்த பக்கங்கள் சாதனத்தின் உள்ளூர் சேமிப்பில் பாதுகாப்பாக உள்ளன.',
    restoreSession: 'அமர்வை மீட்டெடு',
    discardSession: 'கைவிடு',
    recentHeading: 'சமீபத்திய ஆவணங்கள்',
    emptyRecent: 'இன்னும் ஆவணங்கள் சேமிக்கப்படவில்லை. தொடங்க ஸ்கேன் செய்யுங்கள் அல்லது PDF பதிவேற்றுங்கள்.',
    viewAll: 'அனைத்து ஆவணங்களையும் காண்க',
    privacyNote: '100% ஆஃப்லைன் செயலாக்கம் · கணக்கு தேவையில்லை · கோப்புகள் உங்கள் சாதனத்திலேயே இருக்கும்',
  },
  scanner: {
    titleDoc: 'ஆவண ஸ்கேனர்',
    titleBook: 'புத்தக ஸ்கேனர்',
    titlePhoto: 'புகைப்பட ஸ்கேனர்',
    modeSingle: 'ஒற்றைப் பக்கம்',
    modeTwoPage: 'இரட்டைப் பக்கம்',
    modeManual: 'கையேடு',
    modeBatch: 'தொகுப்பு',
    startCamera: 'கேமராவைத் திற',
    stopCamera: 'கேமராவை மூடு',
    capture: 'புகைப்படம் எடு',
    autoCapture: 'தானியங்கிப் பதிவு',
    flashOn: 'ஃபிளாஷ் இயக்கம்',
    flashOff: 'ஃபிளாஷ் நிறுத்தம்',
    switchCamera: 'கேமரா மாற்று',
    importImages: 'படங்களைச் சேர்',
    cameraPermissionTitle: 'கேமரா அனுமதி தேவை',
    cameraPermissionDesc: 'நேரடியாக ஸ்கேன் செய்ய கேமரா அனுமதி வழங்குங்கள் அல்லது உங்கள் சாதனத்திலிருந்து படங்களைத் தேர்ந்தெடுங்கள்.',
    cameraUnavailable: 'இந்த சாதனத்தில் நேரடி கேமரா கிடைக்கவில்லை. சாதனத்திலுள்ள படங்களைப் பதிவேற்றிப் பயன்படுத்தலாம்.',
    cameraRestarted: 'சேமித்த அனைத்துப் பக்கங்களுடனும் கேமரா அமர்வு தொடர்கிறது.',
    autoDetectEdges: 'ஓரங்களைத் தானாகக் கண்டறி',
    autoDetectSpine: 'மையக் கோட்டைக் கண்டறி',
    splitSpread: 'இடது & வலதாகப் பிரி',
    splitSpreadSuccess: 'புத்தகப் பக்கம் இடது மற்றும் வலது பக்கங்களாகப் பிரிக்கப்பட்டது.',
    cropCornersHint: 'பக்க எல்லையைச் சரிசெய்ய 4 மூலைக் கைப்பிடிகளை இழுக்கவும்.',
    spineLineHint: 'புத்தகத்தின் நடுப்பகுதியைச் சரிசெய்ய கோடமைந்த மையக் கோட்டை நகர்த்தவும்.',
    filters: {
      original: 'மூலம்',
      color: 'வண்ணம்',
      enhancedColor: 'மேம்பட்ட வண்ணம்',
      magicColor: 'மேஜிக் கலர்',
      shadowRemoval: 'நிழல் நீக்கம்',
      grayscale: 'சாம்பல் நிறம்',
      bw: 'கருப்பு வெள்ளை',
      document: 'ஆவணம்',
    },
    applyToAll: 'எல்லா பக்கங்களுக்கும் இடு',
    adjustments: {
      brightness: 'வெளிச்சம்',
      contrast: 'மாறுபாடு',
      saturation: 'நிறச் செறிவு',
      sharpness: 'கூர்மை',
      warmth: 'வெப்ப நிறம்',
      shadowRemoval: 'நிழல் சீரமைப்பு',
      dewarp: 'வளைந்த பக்கம் நேராக்கு',
      autoRestore: 'தானியங்கிப் பட சீரமைப்பு',
    },
    beforeAfter: 'முன் / பின்',
    before: 'மூலம்',
    after: 'சீரமைத்தது',
    runOcr: 'உரையை எடு (OCR)',
    ocrAllPages: 'எல்லாப் பக்க OCR',
    ocrRunning: 'உரை கண்டறியப்படுகிறது...',
    ocrResult: 'கண்டறியப்பட்ட உரை',
    ocrOfflineNotice: 'முதல் முறை OCR இயக்க மொழித் தரவு தேவை. ஆஃப்லைனில் தரவு சேமிக்கப்படவில்லை எனில் இது முழுமையடையாமல் போகலாம்.',
    liveEdgesDetected: 'பக்க எல்லை கண்டறியப்பட்டது',
    dragToReorder: 'பக்க வரிசையை மாற்ற சிறுபடங்களை இழுக்கவும்',
    noPagesYet: 'இன்னும் பக்கங்கள் பதிவு செய்யப்படவில்லை',
    noPagesHint: 'ஸ்கேன் செய்ய கேமராவைத் திறக்கவும் அல்லது படங்களை இறக்குமதி செய்யவும்.',
    moveLeft: 'முன் நகர்த்து',
    moveRight: 'பின் நகர்த்து',
    deletePageTitle: 'ஸ்கேன் செய்த பக்கத்தை நீக்கவா?',
    deletePageDesc: 'தேர்ந்தெடுக்கப்பட்ட பக்கம் தற்போதைய அமர்விலிருந்து நீக்கப்படும்.',
    exportTitle: 'ஸ்கேன் ஏற்றுமதி',
    format: 'வடிவம்',
    pageSize: 'PDF பக்க அளவு',
    orientation: 'பக்கத் திசை',
    quality: 'படத் தரம்',
    resolution: 'தெளிவுத்திறன் (DPI)',
    compression: 'சுருக்க நிலை',
    resLow: '150 DPI (சிறியது)',
    resMedium: '200 DPI (சமநிலை)',
    resHigh: '300 DPI (அச்சு)',
    compMaximum: 'சிறிய கோப்பு',
    compBalanced: 'சமநிலை',
    compHigh: 'உயர் தரம்',
    estimatedSize: 'மதிப்பிடப்பட்ட அளவு',
    fileName: 'கோப்பின் பெயர்',
    searchableOcr: 'தேடக்கூடிய OCR உரையைச் சேர் (கிடைத்தால்)',
    saveToLibrary: 'நூலகத்தில் சேமி',
    downloadNow: 'பதிவிறக்கு',
    autoSavedHint: 'பதிவு செய்யப்படும் ஒவ்வொரு பக்கமும் உடனடியாக உள்ளூர் சேமிப்பில் பாதுகாக்கப்படும்.',
    newSession: 'புதிய அமர்வு',
    discardSessionTitle: 'தற்போதைய ஸ்கேன் அமர்வை அழிக்கவா?',
    discardSessionDesc: 'இந்த அமர்வில் சேமிக்கப்படாத அனைத்துப் பக்கங்களும் நீக்கப்படும்.',
    capturedCount: 'பக்கங்கள் அமர்வில்',
    zoomControl: 'பெரிதாக்கு',
    exposureControl: 'ஒளிப்பதிவு',
    reprocessAll: 'அனைத்தையும் புதுப்பி',
    restoreOriginal: 'சீரமைப்பை மீட்டமை',
    editCrop: 'வெட்டை மாற்று',
    doneCrop: 'வெட்டைப் பயன்படுத்து',
    keyboardHint: 'குறுக்குவழிகள்: Ctrl+Z செயல்தவிர் · Ctrl+Y மீண்டும் · ←/→ பக்கம் மாற்று · Space பதிவு',
  },
  tools: {
    title: 'அனைத்து PDF கருவிகள்',
    subtitle: 'திருத்தம், சுருக்கம், பாதுகாப்பு மற்றும் மாற்றுவதற்கான 24 ஆஃப்லைன் கருவிகள்.',
    searchPlaceholder: 'PDF கருவிகளைத் தேடு...',
    categories: {
      all: 'அனைத்தும் (24)',
      editing: 'திருத்தம் (10)',
      optimization: 'மேம்படுத்தல் (4)',
      security: 'பாதுகாப்பு (3)',
      conversion: 'மாற்றம் (7)',
    },
    selectPdfFirst: 'PDF கோப்பைப் பதிவேற்றவும் அல்லது நூலகத்திலிருந்து தேர்ந்தெடுக்கவும்.',
    useLibraryDoc: 'நூலகத்திலிருந்து எடு',
    runTool: 'கோப்பைச் செயலாக்கு',
    processingDone: 'செயலாக்கம் முடிந்தது',
    outputReady: 'வெளியீட்டுக் கோப்பு பதிவிறக்கம் அல்லது சேமிக்கத் தயார்.',
    items: {
      merge: { name: 'PDF இணை', desc: 'பல PDF கோப்புகளை ஒரே ஆவணமாக இணைக்கவும்.' },
      split: { name: 'PDF பிரி', desc: 'குறிப்பிட்ட பக்கங்களைப் புதிய PDF கோப்பாகப் பிரிக்கவும்.' },
      'delete-pages': { name: 'பக்கங்களை நீக்கு', desc: 'தேவையற்ற பக்கங்களைத் தேர்ந்தெடுத்து அகற்றவும்.' },
      'rearrange-pages': { name: 'பக்கங்களை வரிசைப்படுத்து', desc: 'பக்கங்களை விரும்பிய வரிசையில் மாற்றியமைக்கவும்.' },
      'rotate-pages': { name: 'பக்கங்களைச் சுழற்று', desc: 'தனிப்பட்ட அல்லது அனைத்துப் பக்கங்களையும் 90°, 180°, 270° சுழற்றவும்.' },
      signature: { name: 'டிஜிட்டல் கையொப்பம்', desc: 'கையொப்பத்தை வரைந்து அல்லது தட்டச்சு செய்து எந்தப் பக்கத்திலும் சேர்க்கவும்.' },
      watermark: { name: 'வாட்டர்மார்க்', desc: 'ஒவ்வொரு பக்கத்திலும் மெல்லிய சாய்வு உரையைச் சேர்க்கவும்.' },
      'page-numbers': { name: 'பக்க எண்கள்', desc: 'மேல் அல்லது கீழ் பகுதியில் பக்க எண்களைச் சேர்க்கவும்.' },
      bookmarks: { name: 'புக்மார்க்குகள்', desc: 'PDF பொருளடக்க புக்மார்க்குகளை உருவாக்கி ஒழுங்கமைக்கவும்.' },
      compress: { name: 'சுருக்கு', desc: 'PDF, JPG, PNG, WebP கோப்புகளை இலக்கு அளவிற்கு ஏற்பச் சுருக்கவும்.' },
      grayscale: { name: 'சாம்பல் நிறம்', desc: 'அனைத்துப் பக்கங்களையும் தெளிவான கருப்பு-வெள்ளை சாம்பல் நிறமாக மாற்றவும்.' },
      repair: { name: 'PDF சரிசெய்', desc: 'சேதமடைந்த PDF கட்டமைப்பு மற்றும் அட்டவணைகளைச் சீரமைக்கவும்.' },
      compare: { name: 'PDF ஒப்பிடு', desc: 'இரண்டு PDF கோப்புகளின் காட்சி மற்றும் உரை வேறுபாடுகளைக் காண்க.' },
      protect: { name: 'PDF பாதுகா', desc: 'உள்ளூர் AES-256 கடவுச்சொல் பெட்டகத்தில் PDF ஐப் பாதுகாப்பாகப் பூட்டவும்.' },
      unlock: { name: 'PDF திற', desc: 'AES-256 பெட்டகம் அல்லது கடவுச்சொல் கொண்ட PDF ஐத் திறக்கவும்.' },
      metadata: { name: 'மெட்டாடேட்டா திருத்தி', desc: 'தலைப்பு, ஆசிரியர், பொருள் மற்றும் முக்கியச் சொற்களைத் திருத்தவும்.' },
      convert: { name: 'மாற்று', desc: 'PDF ஐ Word, Excel, PowerPoint, JPG, PNG மற்றும் பட வடிவங்களுக்கு மாற்றவும்.' },
      'pdf-to-image': { name: 'PDF → படம்', desc: 'பக்கங்களைத் தெளிவான JPG அல்லது PNG படங்களாக மாற்றவும்.' },
      'image-to-pdf': { name: 'படம் → PDF', desc: 'ஒன்று அல்லது அதற்கு மேற்பட்ட படங்களை PDF கோப்பாக இணைக்கவும்.' },
      'pdf-to-zip': { name: 'PDF → ZIP தொகுப்பு', desc: 'அனைத்துப் பக்கங்களையும் ZIP கோப்பாகத் தொகுத்து ஏற்றுமதி செய்யவும்.' },
      'extract-images': { name: 'படங்களைப் பிரித்தெடு', desc: 'PDF இல் உள்ள படங்களை அல்லது உயர் தெளிவு பக்கப் படங்களை எடுக்கவும்.' },
      'pdf-to-text': { name: 'PDF → உரை', desc: 'ஒவ்வொரு பக்கத்திலிருந்தும் தேடக்கூடிய சாதாரண உரையைப் பிரித்தெடுக்கவும்.' },
      'pdf-redact-crop': { name: 'PDF மறை & வெட்டு', desc: 'ரகசியப் பகுதிகளைக் கருப்பாக்கி மறைக்கவும் அல்லது பக்க ஓரங்களை வெட்டவும்.' },
      'image-editor': { name: 'படம் அளவு & வெட்டு', desc: 'படங்களை ஆஃப்லைனில் வெட்டவும், அளவிடவும், சுழற்றவும் & மங்கலாக்கவும்.' },
    },
    params: {
      pageRange: 'பக்க வரம்பு',
      pageRangeHint: 'எ.கா: 1-3, 5',
      rotationAngle: 'சுழற்சி கோணம்',
      watermarkText: 'வாட்டர்மார்க் உரை',
      watermarkOpacity: 'தெளிவு நிலை',
      position: 'இடம்',
      startNumber: 'தொடக்க எண்',
      fontSize: 'எழுத்து அளவு',
      password: 'கடவுச்சொல்',
      confirmPassword: 'கடவுச்சொல் உறுதிப்படுத்தல்',
      vaultNotice: 'Cutify இல் நேரடியாகத் திறக்கும் .pkvault கோப்பாக AES-256-GCM குறியாக்கம் பயன்படுத்தப்படுகிறது.',
      unlockNotice: 'Cutify .pkvault AES-256 கோப்புகளையும் கடவுச்சொல் பாதுகாத்த PDF கோப்புகளையும் ஆதரிக்கிறது.',
      title: 'தலைப்பு',
      author: 'ஆசிரியர்',
      subject: 'பொருள்',
      keywords: 'முக்கியச் சொற்கள்',
      imageFormat: 'பட வடிவம்',
      dpiScale: 'தெளிவு அளவு',
      signatureDraw: 'வரைக',
      signatureType: 'தட்டச்சு',
      signatureClear: 'அழி',
      signaturePage: 'சேர்க்க வேண்டிய பக்கம்',
      compareSecondPdf: 'ஒப்பிட இரண்டாவது PDF',
      bookmarkTitle: 'புக்மார்க் தலைப்பு',
      bookmarkPage: 'பக்க எண்',
      addBookmark: 'புக்மார்க் சேர்',
      compressionLevel: 'சுருக்க அளவு',
      low: 'குறைவு (உயர் தரம்)',
      medium: 'சமநிலை',
      high: 'அதிகம் (சிறிய அளவு)',
      extractedText: 'எடுக்கப்பட்ட உரை',
      noImagesFound: 'தனித்த உள்ளமைந்த படங்கள் இல்லை; பக்க முன்னோட்டப் படங்கள் கிடைக்கின்றன.',
      diffSummary: 'வேறுபாடுகள் சுருக்கம்',
      pagesSelected: 'பக்கங்கள் தேர்வு',
      moveUp: 'மேலே நகர்த்து',
      moveDown: 'கீழே நகர்த்து',
    },
  },
  viewer: {
    title: 'PDF பார்வையாளர்',
    emptyTitle: 'படிக்க PDF கோப்பைத் திறக்கவும்',
    emptyDesc: 'சாதனத்திலிருந்து PDF ஐத் தேர்ந்தெடுக்கவும் அல்லது நூலகத்தில் சேமித்த ஆவணத்தைத் திறக்கவும்.',
    openLocalPdf: 'உள்ளூர் PDF திற',
    searchPlaceholder: 'PDF இல் உரை தேடு...',
    matches: 'முடிவுகள்',
    zoomIn: 'பெரிதாக்கு',
    zoomOut: 'சிறிதாக்கு',
    fitWidth: 'பொருத்து',
    print: 'அச்சிடு',
    bookmarks: 'புக்மார்க்குகள்',
    addBookmarkHere: 'இந்தப் பக்கத்தைப் புக்மார்க் செய்',
    noBookmarks: 'இன்னும் புக்மார்க்குகள் இல்லை.',
    passwordRequired: 'இந்த PDF கடவுச்சொல்லால் பாதுகாக்கப்பட்டுள்ளது.',
    enterPassword: 'கடவுச்சொல்லை உள்ளிடுக',
    wrongPassword: 'தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும்.',
    pageOf: '/',
  },
  documents: {
    title: 'ஆவணங்கள்',
    subtitle: 'ஸ்கேன்கள், புகைப்படங்கள் & PDF கோப்புகளைக் கோப்புறைகளில் ஒழுங்கமைக்கவும்.',
    newFolder: 'புதிய கோப்புறை',
    folderNamePlaceholder: 'கோப்புறை பெயர்',
    rootFolder: 'அனைத்துக் கோப்புகள்',
    allDocuments: 'அனைத்து ஆவணங்கள்',
    favoritesOnly: 'பிடித்தவை',
    recentScans: 'சமீபத்திய ஸ்கேன்கள்',
    recentFiles: 'சமீபத்தியவை',
    findDuplicates: 'நகல்களைச் சரிபார்',
    duplicatesFound: 'நகல் தொகுப்பு(கள்) கண்டறியப்பட்டன',
    noDuplicates: 'நகல் கோப்புகள் ஏதுமில்லை.',
    sortBy: 'வரிசை',
    sortName: 'பெயர்',
    sortDate: 'தேதி',
    sortSize: 'அளவு',
    sortRecent: 'சமீபத்தியது',
    tags: 'குறிச்சொற்கள்',
    allTags: 'எல்லாக் குறிச்சொற்கள்',
    editTags: 'குறிச்சொற்களைத் திருத்து',
    tagPlaceholder: 'கால்புள்ளி பிரித்து எழுதவும் (எ.கா: ரசீது, வேலை)',
    searchPlaceholder: 'பெயர், குறிச்சொல் அல்லது உரையைத் தேடு...',
    emptyTitle: 'இங்கே ஆவணங்கள் இல்லை',
    emptyDesc: 'உங்கள் நூலகத்தை நிரப்ப ஸ்கேன் செய்யுங்கள், PDF கருவியை இயக்குங்கள் அல்லது கோப்பைப் பதிவேற்றுங்கள்.',
    renameTitle: 'ஆவணப் பெயரை மாற்று',
    deleteTitle: 'ஆவணத்தை நீக்கவா?',
    deleteDesc: 'இது உள்ளூர் உலாவிச் சேமிப்பிலிருந்து கோப்பை நிரந்தரமாக நீக்கும்.',
    deleteFolderTitle: 'கோப்புறையை நீக்கவா?',
    deleteFolderDesc: 'இந்தக் கோப்புறையிலுள்ள கோப்புகள் அனைத்தும் அனைத்துக் கோப்புகள் பகுதிக்கு மாற்றப்படும்.',
    nameCol: 'பெயர்',
    typeCol: 'வகை',
    sizeCol: 'அளவு',
    updatedCol: 'மாற்றப்பட்டது',
    actionsCol: 'செயல்கள்',
    openInViewer: 'திற',
    moveToFolder: 'கோப்புறைக்கு மாற்று',
    noFolder: 'எதுவுமில்லை (முதன்மை)',
  },
  settings: {
    title: 'அமைப்புகள்',
    subtitle: 'மொழி, தோற்றம், ஸ்கேனர் இயல்புநிலை & உள்ளூர் சேமிப்பு.',
    language: 'மொழி',
    languageDesc: 'இடைமுக மொழியைத் தேர்ந்தெடுக்கவும். இயல்புநிலையில் உங்கள் கணினி மொழி பயன்படுத்தப்படும்.',
    appearance: 'தோற்றம்',
    appearanceDesc: 'வெளிச்சம் மற்றும் இருள் வண்ணப் பாணிகளுக்கிடையே மாற்றவும்.',
    defaultScan: 'ஸ்கேனர் இயல்புநிலை',
    defaultPageSize: 'இயல்புநிலை PDF பக்க அளவு',
    defaultQuality: 'இயல்புநிலை ஏற்றுமதி தரம்',
    defaultFilter: 'இயல்புநிலை ஸ்கேன் வடிப்பான்',
    storageTitle: 'உள்ளூர் சேமிப்பு & மீட்பு',
    storageDesc: 'அனைத்து ஸ்கேன்கள், PDF கோப்புகள், கோப்புறைகள் & மீட்பு அமர்வுகள் இந்த உலாவியின் IndexedDB இலேயே சேமிக்கப்படுகின்றன.',
    clearAllData: 'அனைத்துத் தரவையும் அழி',
    clearAllDataTitle: 'அனைத்து உள்ளூர் ஆவணங்களையும் ஸ்கேன் அமர்வுகளையும் நீக்கவா?',
    clearAllDataDesc: 'இந்த உலாவியில் சேமிக்கப்பட்ட அனைத்து ஆவணங்கள், கோப்புறைகள் மற்றும் மீட்பு அமர்வுகள் நிரந்தரமாக நீக்கப்படும்.',
    privacyTitle: 'ஆஃப்லைன் தனியுரிமை உத்தரவாதம்',
    privacyDesc: 'Cutify அனைத்து PDF கோப்புகளையும் படங்களையும் உங்கள் சாதனத்திலேயே செயலாக்குகிறது. வெளிப்புறச் சேவையகங்களுக்கு எதுவும் பதிவேற்றப்படுவதில்லை; கணக்கும் தேவையில்லை.',
    installTitle: 'Cutify நிறுவு',
    installDesc: 'தனித்த ஆஃப்லைன் செயலியாக உங்கள் முகப்புத் திரை அல்லது கணினியில் நிறுவுங்கள்.',
    iosInstallGuide: 'iPhone/iPad இல்: Safari இல் Share பொத்தானை அழுத்தி, Add to Home Screen என்பதைத் தேர்வு செய்யவும்.',
    aboutTitle: 'செயலி தகவல்',
    aboutDesc: 'ஆஃப்லைன் PDF கருவிகள், புத்தகம் & புகைப்பட ஸ்கேனர், தானியங்கி எல்லைக் கண்டறிதல், IndexedDB மீட்பு மற்றும் தமிழ் உள்ளிட்ட 11 மொழி ஆதரவுடன் கூடிய Cutify Web/PWA பதிப்பு.',
    connectTitle: 'எங்களுடன் இணையுங்கள்',
    connectSubtitle: 'கேள்விகள், கருத்துகள் அல்லது பரிந்துரைகள் உள்ளதா? எங்களைத் தொடர்பு கொள்ளுங்கள்.',
    connectInstagram: 'இன்ஸ்டாகிராம்',
    connectEmail: 'மின்னஞ்சல்',
    connectGitHub: 'கிட்ஹப்',
  },
  compressStudio: {
    title: 'சுருக்கு',
    subtitle: 'PDF, JPG, PNG மற்றும் WebP கோப்புகளின் அளவை இலக்கு அளவுக் கட்டுப்பாட்டுடன் ஆஃப்லைனில் குறைக்கவும்.',
    dropHint: 'PDF அல்லது படத்தைத் தேர்ந்தெடுக்கத் தட்டவும் அல்லது இங்கே இழுத்துப் போடவும்',
    supportedFormats: 'PDF, JPG / JPEG, PNG மற்றும் WebP ஆகியவற்றை ஆதரிக்கிறது',
    targetSizeTitle: 'இலக்கு கோப்பு அளவு (விருப்ப இலக்கு)',
    targetSizeHint: 'முன்-அமைப்பைத் தேர்ந்தெடுக்கவும் அல்லது தனிப்பயன் அளவை உள்ளிடவும். தெளிவைக் கெடுக்காமல் இலக்கை அடைய முடியாதபோது நெருக்கமான சிறந்த முடிவு வழங்கப்படும்.',
    customTarget: 'தனிப்பயன் இலக்கு',
    noTarget: 'தரம் மட்டும்',
    qualityTitle: 'சுருக்கத் தரம்',
    presetLow: 'குறைவு (மிகச் சிறியது)',
    presetMedium: 'நடுத்தரம் (சமநிலை)',
    presetHigh: 'அதிகம் (மிகத் தெளிவு)',
    compressBtn: 'கோப்பைச் சுருக்கு',
    compressing: 'சுருக்கப்படுகிறது...',
    originalLabel: 'மூலம்',
    compressedLabel: 'சுருக்கப்பட்டது',
    reductionLabel: 'அளவு குறைப்பு',
    savedLabel: 'சேமிக்கப்பட்டது',
    targetHit: 'இலக்கு கோப்பு அளவு எட்டப்பட்டது.',
    targetMissed: 'ஏற்றுக்கொள்ள முடியாத தர இழப்பின்றி சரியான இலக்கை அடைய முடியவில்லை. நெருக்கமான தெளிவான முடிவு இங்கே உள்ளது.',
    alreadyUnderTarget: 'இந்தக் கோப்பு ஏற்கனவே உங்கள் இலக்கு அளவை விடச் சிறியதாக உள்ளது.',
    alreadyOptimal: 'இந்தக் கோப்பு ஏற்கனவே நன்கு சுருக்கப்பட்டுள்ளது — அளவு பெரிதாகாமல் இருக்க மூலக் கோப்பே வைக்கப்பட்டது.',
    textRasterizedNote: 'பக்க அளவு மற்றும் திசையை மாற்றாமல் கோப்பு அளவைக் குறைக்கப் பக்கங்கள் படங்களாக மேம்படுத்தப்பட்டன.',
    pngQuantizedNote: 'இலக்கு அளவை நெருங்க PNG கோப்பு வண்ண-தட்டு மேம்படுத்தலைப் (.png) பயன்படுத்தியது.',
    resizedNote: 'இலக்கு அளவை நெருங்க படத் தெளிவு விகிதாசாரமாகக் குறைக்கப்பட்டது.',
    methodLosslessPdf: 'இழப்பற்ற PDF கட்டமைப்பு மேம்பாடு (உரை பாதுகாக்கப்பட்டது)',
    methodAdaptivePdf: 'தகவமைப்பு PDF பக்க மேம்பாடு',
    methodLosslessPng: 'இழப்பற்ற PNG மேம்பாடு',
    methodQuantizedPng: 'வண்ண-தட்டு PNG மேம்பாடு',
    methodLossyImage: 'தர-சீரமைப்பு பட குறியாக்கம்',
    methodOriginalKept: 'மூலக் கோப்பு பாதுகாக்கப்பட்டது',
    previewTitle: 'சுருக்கப்பட்ட முன்னோட்டம்',
    invalidFile: 'ஆதரிக்கப்படாத கோப்பு வகை. PDF, JPG, PNG அல்லது WebP கோப்பைத் தேர்ந்தெடுக்கவும்.',
    webpUnsupported: 'இந்த உலாவி/WebView இல் WebP குறியாக்கம் ஆதரிக்கப்படவில்லை.',
    saveToLibrary: 'நூலகத்தில் சேமி',
    changeFile: 'கோப்பை மாற்று',
    dimensionsLabel: 'பரிமாணங்கள்',
  },
  convertStudio: {
    title: 'மாற்று',
    subtitle: 'PDF கோப்புகளை Office ஆவணங்கள் அல்லது படங்களாகவும், பட வடிவங்களை ஒன்றிலிருந்து மற்றொன்றாகவும் ஆஃப்லைனில் மாற்றவும்.',
    stepSelect: '1. மாற்ற வகையைத் தேர்ந்தெடு',
    stepUpload: '2. மூலக் கோப்பைப் பதிவேற்று',
    stepOptions: '3. மாற்ற விருப்பங்கள்',
    stepResult: '4. மாற்றப்பட்ட கோப்பு',
    groupPdf: 'PDF மாற்றங்கள்',
    groupImage: 'பட மாற்றங்கள்',
    dropHint: 'மூலக் கோப்பைத் தேர்ந்தெடுக்கத் தட்டவும் அல்லது இழுத்துப் போடவும்',
    addMoreImages: 'மேலும் படங்களைச் சேர்',
    convertBtn: 'கோப்பை மாற்று',
    converting: 'மாற்றப்படுகிறது...',
    qualityLabel: 'வெளியீட்டுத் தரம்',
    backgroundLabel: 'பின்னணி நிறம் (வெளிப்படையான பகுதிகளுக்கு)',
    renderScaleLabel: 'படத் தெளிவு',
    pptxModeLabel: 'ஸ்லைடு உருவாக்க முறை',
    pptxEditable: 'திருத்தக்கூடிய உரைப் பெட்டிகள்',
    pptxImage: 'துல்லிய அமைப்பு (பட ஸ்லைடுகள்)',
    pdfPageSizeLabel: 'PDF பக்க அளவு',
    pageSizeFit: 'படத்திற்கேற்ப',
    pageSizeA4: 'A4',
    pageSizeLetter: 'Letter',
    resizeLabel: 'அதிகபட்ச பரிமாணம் (விருப்பம்)',
    resizeOriginal: 'மூல அளவைப் பாதுகா',
    modeEditable: 'PDF உரையிலிருந்து திருத்தக்கூடிய உள்ளடக்கம் உருவாக்கப்பட்டது',
    modeMixed: 'கலப்பு (திருத்தக்கூடிய உரை + ஸ்கேன் பக்கப் படங்கள்)',
    modeImagePages: 'அமைப்பைப் பாதுகாக்க ஸ்கேன்/படப் பக்கங்கள் இணைக்கப்பட்டன',
    warnScannedEmbedded: 'சில பக்கங்களில் தேர்ந்தெடுக்கக்கூடிய உரை இல்லை (ஸ்கேன் PDF); எனவே அமைப்பைப் பாதுகாக்க அவை தெளிவான படங்களாகச் சேர்க்கப்பட்டன.',
    warnNoTableText: 'இந்த PDF இல் தேர்ந்தெடுக்கக்கூடிய உரை/அட்டவணை கிடைக்கவில்லை. இது ஸ்கேன் செய்யப்பட்டதாக இருக்கலாம் — OCR அல்லது PDF → JPG/PNG ஐ முயற்சிக்கவும்.',
    warnComplexLayout: 'PDF உரை ஒருங்கிணைப்புகளிலிருந்து முழுமையாக ஆஃப்லைனில் உருவாக்கப்பட்டது. சிக்கலான பல-நெடுவரிசை வடிவமைப்புகளுக்குச் சிறிய திருத்தங்கள் தேவைப்படலாம்.',
    downloadAllZip: 'அனைத்தையும் பதிவிறக்கு (ZIP)',
    downloadFile: 'பதிவிறக்கு',
    previewTitle: 'முன்னோட்டம்',
    wrongPdf: 'இந்த மாற்றத்திற்குச் சரியான PDF (.pdf) கோப்பைப் பதிவேற்றவும்.',
    wrongJpg: 'இந்த மாற்றத்திற்கு JPG / JPEG படத்தைப் பதிவேற்றவும்.',
    wrongPng: 'இந்த மாற்றத்திற்கு PNG (.png) படத்தைப் பதிவேற்றவும்.',
    wrongWebp: 'இந்த மாற்றத்திற்கு WebP (.webp) படத்தைப் பதிவேற்றவும்.',
    wrongImage: 'JPG, PNG அல்லது WebP படங்களைப் பதிவேற்றவும்.',
    webpUnsupported: 'இந்த உலாவி/WebView இல் WebP குறியாக்கம் ஆதரிக்கப்படவில்லை.',
    saveToLibrary: 'நூலகத்தில் சேமி',
    clearFiles: 'அழி',
    items: {
      'pdf-to-docx': { name: 'PDF → Word', desc: 'தலைப்புகள், பத்திகள் மற்றும் பக்கப் பிரிவுகளுடன் திருத்தக்கூடிய .docx.' },
      'pdf-to-xlsx': { name: 'PDF → Excel', desc: 'வரிசைகள் மற்றும் நெடுவரிசைகளை .xlsx விரிதாள் கலங்களாகப் பிரித்தெடு.' },
      'pdf-to-pptx': { name: 'PDF → PowerPoint', desc: 'திருத்தக்கூடிய உரை அல்லது துல்லியப் பட ஸ்லைடுகளாக .pptx உருவாக்கு.' },
      'pdf-to-jpg': { name: 'PDF → JPG', desc: 'ஒவ்வொரு PDF பக்கத்தையும் தனித்தனி JPG படங்களாக மாற்று.' },
      'pdf-to-png': { name: 'PDF → PNG', desc: 'ஒவ்வொரு PDF பக்கத்தையும் தனித்தனி PNG படங்களாக மாற்று.' },
      'jpg-to-png': { name: 'JPG → PNG', desc: 'JPEG படங்களை இழப்பற்ற PNG வடிவத்திற்கு மாற்று.' },
      'png-to-jpg': { name: 'PNG → JPG', desc: 'PNG படங்களை விருப்பப் பின்னணி நிறத்துடன் JPG ஆக மாற்று.' },
      'jpg-to-webp': { name: 'JPG → WebP', desc: 'JPEG படங்களைச் சிறிய அளவுள்ள WebP ஆக மாற்று.' },
      'png-to-webp': { name: 'PNG → WebP', desc: 'வெளிப்படைத்தன்மையுடன் PNG படங்களை WebP ஆக மாற்று.' },
      'webp-to-jpg': { name: 'WebP → JPG', desc: 'WebP படங்களை எங்கும் இயங்கும் JPG ஆக மாற்று.' },
      'webp-to-png': { name: 'WebP → PNG', desc: 'WebP படங்களை இழப்பற்ற PNG ஆக மாற்று.' },
      'image-to-pdf': { name: 'படம் → PDF', desc: 'ஒன்று அல்லது அதற்கு மேற்பட்ட படங்களை PDF கோப்பாக இணை.' },
    },
  },
  toolsHub: {
    title: 'அனைத்து கருவிகள்',
    subtitle: 'PDF, படம், சுருக்கம், மாற்றம், ஸ்கேன் மற்றும் பார்வை கருவிகள் அனைத்தும் ஒரே இடத்தில்.',
    searchPlaceholder: 'கருவிகளைத் தேடு (எ.கா. சுருக்கம், Word, JPG, இணை)...',
    clearSearch: 'தேடலை அழி',
    allCategory: 'அனைத்தும்',
    favoritesTitle: 'விருப்பக் கருவிகள்',
    favoritesEmpty: 'விரைவான அணுகலுக்கு எந்தக் கருவியிலும் நட்சத்திரத்தைத் தட்டவும்.',
    recentTitle: 'சமீபத்தில் பயன்படுத்தியவை',
    recentEmpty: 'நீங்கள் திறக்கும் கருவிகள் இங்கே தானாகத் தோன்றும்.',
    addFavorite: 'விருப்பத்தில் சேர்',
    removeFavorite: 'விருப்பத்திலிருந்து நீக்கு',
    backToHub: 'அனைத்து கருவிகள்',
    resultsCount: 'கருவிகள்',
    offlineCatalogNote: 'ஆஃப்லைன் கருவிகள் தயார் · இணைய இணைப்பில் ஆன்லைன் கருவிகள் தோன்றும்',
    onlineCatalogNote: 'ஆஃப்லைன் கருவிகள் தயார்',
    onlineOnlyTag: 'ஆன்லைன்',
    offlineBlockedTitle: 'இந்தக் கருவிக்கு இணைய இணைப்பு தேவை',
    offlineBlockedDesc: 'ஆன்லைன் கருவிகளை இயக்க இணையத்துடன் இணையுங்கள் அல்லது ஆஃப்லைன் கருவிகளுக்குத் திரும்புங்கள்.',
    backToOfflineTools: 'ஆஃப்லைன் கருவிகளுக்குத் திரும்பு',
    categories: {
      compress: 'சுருக்கம்',
      convert: 'மாற்றம்',
      pdf: 'PDF கருவிகள்',
      image: 'படக் கருவிகள்',
      'scan-create': 'ஸ்கேன் & உருவாக்கம்',
      'view-manage': 'பார்வை & மேலாண்மை',
    },
    items: {
      'pdf-compress': {
        name: 'PDF சுருக்கம்',
        desc: 'தரத் தேர்வு அல்லது இலக்கு KB/MB அளவுடன் PDF கோப்பின் அளவைக் குறை.',
      },
      'image-compress': {
        name: 'படம் சுருக்கம்',
        desc: 'JPG, JPEG, PNG மற்றும் WebP படங்களை இலக்கு அளவுடன் சுருக்கு.',
      },
      settings: {
        desc: 'மொழி, ஒளி/இருண்ட தோற்றம், ஸ்கேனர் அமைப்புகள் மற்றும் சேமிப்பகம்.',
      },
    },
  },
};

const partialLocales: Record<Exclude<LocaleCode, 'en' | 'ta'>, DeepPartial<TranslationStrings>> = {
  hi: {
    tagline: 'ऑफ़लाइन PDF टूलकिट और डॉक्यूमेंट स्कैनर',
    nav: { home: 'होम', scanner: 'स्कैनर', tools: 'PDF टूल्स', viewer: 'PDF व्यूअर', documents: 'दस्तावेज़', settings: 'सेटिंग्स' },
    common: {
      open: 'खोलें', save: 'सहेजें', cancel: 'रद्द करें', delete: 'हटाएँ', rename: 'नाम बदलें', close: 'बंद करें',
      download: 'डाउनलोड', export: 'निर्यात', apply: 'लागू करें', reset: 'रीसेट', search: 'खोजें',
      loading: 'लोड हो रहा है...', processing: 'प्रोसेस हो रहा है...', back: 'वापस', next: 'अगला', previous: 'पिछला',
      done: 'हो गया', copy: 'कॉपी', copied: 'कॉपी हो गया', share: 'साझा करें', confirm: 'पुष्टि करें',
      all: 'सभी', grid: 'ग्रिड', list: 'सूची', lightTheme: 'लाइट', darkTheme: 'डार्क',
      installApp: 'ऐप इंस्टॉल करें', offlineMode: 'ऑफ़लाइन मोड — सभी कार्य आपके डिवाइस पर होते हैं।',
      undo: 'पूर्ववत', redo: 'फिर से करें', duplicate: 'डुप्लीकेट', rotate: 'घुमाएँ', retake: 'दोबारा लें', clear: 'साफ़ करें',
    },
    home: {
      headline: 'निजी तौर पर PDF स्कैन, सुधारें और संपादित करें।',
      subtitle: 'सब कुछ आपके डिवाइस पर चलता है — बिना अपलोड के, तुरंत सत्र रिकवरी और 39 PDF टूल्स के साथ।',
      shortcuts: {
        scanDoc: 'दस्तावेज़ स्कैन', scanDocDesc: 'ऑटो-क्रॉप, पर्सपेक्टिव सुधार और शैडो सफ़ाई',
        scanBook: 'पुस्तक स्कैन', scanBookDesc: 'दो-पृष्ठ पहचान और मध्य रीढ़ विभाजन',
        scanPhoto: 'फ़ोटो स्कैन', scanPhotoDesc: 'रंग सुधार और पुरानी फ़ोटो बहाली',
        openPdf: 'PDF खोलें', openPdfDesc: 'देखें, टेक्स्ट खोजें, ज़ूम और प्रिंट करें',
        allTools: 'सभी PDF टूल्स', allToolsDesc: '39 संपादन, अनुकूलन, सुरक्षा और रूपांतरण टूल्स',
        recentDocs: 'हाल के दस्तावेज़', recentDocsDesc: 'फ़ोल्डर, पसंदीदा और डुप्लीकेट जांचें',
      },
      recoveryBannerTitle: 'अधूरा स्कैन सत्र मिला',
      restoreSession: 'सत्र पुनर्स्थापित करें',
      discardSession: 'छोड़ें',
      recentHeading: 'हाल के दस्तावेज़',
      viewAll: 'सभी दस्तावेज़ देखें',
    },
    scanner: {
      titleDoc: 'दस्तावेज़ स्कैनर', titleBook: 'पुस्तक स्कैनर', titlePhoto: 'फ़ोटो स्कैनर',
      modeSingle: 'एकल पृष्ठ', modeTwoPage: 'दो-पृष्ठ पुस्तक', modeManual: 'मैनुअल', modeBatch: 'बैच',
      startCamera: 'कैमरा खोलें', stopCamera: 'कैमरा बंद करें', capture: 'कैप्चर', autoCapture: 'ऑटो-कैप्चर',
      importImages: 'छवियाँ आयात करें', autoDetectEdges: 'किनारे पहचानें', autoDetectSpine: 'मध्य रेखा पहचानें',
      splitSpread: 'बायाँ व दायाँ अलग करें', applyToAll: 'सभी पृष्ठों पर लागू करें',
      filters: { original: 'मूल', color: 'रंगीन', enhancedColor: 'उन्नत रंग', magicColor: 'मैजिक कलर', shadowRemoval: 'छाया हटाएं', grayscale: 'ग्रेस्केल', bw: 'ब्लैक एंड व्हाइट', document: 'दस्तावेज़' },
      exportTitle: 'स्कैन निर्यात करें', saveToLibrary: 'लाइब्रेरी में सहेजें', downloadNow: 'डाउनलोड करें',
    },
    tools: {
      title: 'सभी PDF टूल्स',
      searchPlaceholder: 'PDF टूल्स खोजें...',
      categories: { all: 'सभी (24)', editing: 'संपादन (10)', optimization: 'अनुकूलन (4)', security: 'सुरक्षा (3)', conversion: 'रूपांतरण (7)' },
      runTool: 'फ़ाइल प्रोसेस करें',
    },
    documents: { title: 'दस्तावेज़', newFolder: 'नया फ़ोल्डर', findDuplicates: 'डुप्लीकेट जांचें', sortName: 'नाम', sortDate: 'तारीख', sortSize: 'आकार' },
    settings: { title: 'सेटिंग्स', language: 'भाषा', appearance: 'रूप', storageTitle: 'स्थानीय संग्रहण', clearAllData: 'सभी डेटा साफ़ करें' },
  },
  de: {
    tagline: 'Offline-PDF-Werkzeuge & Dokumentenscanner',
    nav: { home: 'Start', scanner: 'Scanner', tools: 'PDF-Tools', viewer: 'PDF-Viewer', documents: 'Dokumente', settings: 'Einstellungen' },
    common: {
      open: 'Öffnen', save: 'Speichern', cancel: 'Abbrechen', delete: 'Löschen', rename: 'Umbenennen', close: 'Schließen',
      download: 'Herunterladen', export: 'Exportieren', apply: 'Anwenden', reset: 'Zurücksetzen', search: 'Suchen',
      loading: 'Laden...', processing: 'Verarbeitung...', back: 'Zurück', next: 'Weiter', previous: 'Zurück',
      done: 'Fertig', copy: 'Kopieren', copied: 'Kopiert', share: 'Teilen', confirm: 'Bestätigen',
      all: 'Alle', grid: 'Raster', list: 'Liste', lightTheme: 'Hell', darkTheme: 'Dunkel',
      installApp: 'App installieren', offlineMode: 'Offline-Modus — alle Daten bleiben auf Ihrem Gerät.',
      undo: 'Rückgängig', redo: 'Wiederholen', duplicate: 'Duplizieren', rotate: 'Drehen', retake: 'Neu aufnehmen', clear: 'Leeren',
    },
    home: {
      headline: 'PDFs privat scannen, verbessern und bearbeiten.',
      subtitle: 'Alles läuft lokal auf Ihrem Gerät — ohne Uploads, mit Sitzungswiederherstellung und 39 PDF-Werkzeugen.',
      shortcuts: {
        scanDoc: 'Dokument scannen', scanDocDesc: 'Auto-Zuschnitt, Perspektive & Schattenkorrektur',
        scanBook: 'Buch scannen', scanBookDesc: 'Doppelseiten-Erkennung & Falztrennung',
        scanPhoto: 'Foto scannen', scanPhotoDesc: 'Farbverbesserung & Fotorestaurierung',
        openPdf: 'PDF öffnen', openPdfDesc: 'Lesen, Text suchen, zoomen & drucken',
        allTools: 'Alle PDF-Tools', allToolsDesc: '39 Bearbeitungs-, Sicherheits- & Konvertierungstools',
        recentDocs: 'Letzte Dokumente', recentDocsDesc: 'Ordner, Favoriten & Duplikatprüfung',
      },
      recoveryBannerTitle: 'Offene Scan-Sitzung gefunden',
      restoreSession: 'Wiederherstellen',
      discardSession: 'Verwerfen',
      recentHeading: 'Letzte Dokumente',
      viewAll: 'Alle anzeigen',
    },
    scanner: {
      titleDoc: 'Dokumentenscanner', titleBook: 'Buchscanner', titlePhoto: 'Fotoscanner',
      modeSingle: 'Einzelseite', modeTwoPage: 'Doppelseite', modeManual: 'Manuell', modeBatch: 'Stapel',
      startCamera: 'Kamera starten', stopCamera: 'Kamera schließen', capture: 'Aufnehmen', autoCapture: 'Auto-Aufnahme',
      importImages: 'Bilder importieren', autoDetectEdges: 'Kanten erkennen', autoDetectSpine: 'Buchfalz erkennen',
      splitSpread: 'Links & Rechts trennen', applyToAll: 'Auf alle Seiten anwenden',
      filters: { original: 'Original', color: 'Farbe', enhancedColor: 'Verstärkt', magicColor: 'Magic Color', shadowRemoval: 'Schatten entfernen', grayscale: 'Graustufen', bw: 'Schwarz-Weiß', document: 'Dokument' },
      exportTitle: 'Scan exportieren', saveToLibrary: 'In Bibliothek speichern', downloadNow: 'Herunterladen',
    },
    tools: {
      title: 'Alle PDF-Tools',
      searchPlaceholder: 'Tools suchen...',
      categories: { all: 'Alle (24)', editing: 'Bearbeiten (10)', optimization: 'Optimieren (4)', security: 'Sicherheit (3)', conversion: 'Konvertieren (7)' },
      runTool: 'Datei verarbeiten',
    },
    documents: { title: 'Dokumente', newFolder: 'Neuer Ordner', findDuplicates: 'Duplikate prüfen', sortName: 'Name', sortDate: 'Datum', sortSize: 'Größe' },
    settings: { title: 'Einstellungen', language: 'Sprache', appearance: 'Design', storageTitle: 'Lokaler Speicher', clearAllData: 'Alle Daten löschen' },
  },
  es: {
    tagline: 'Herramientas PDF y escáner sin conexión',
    nav: { home: 'Inicio', scanner: 'Escáner', tools: 'Herramientas', viewer: 'Visor PDF', documents: 'Documentos', settings: 'Ajustes' },
    common: {
      open: 'Abrir', save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', rename: 'Renombrar', close: 'Cerrar',
      download: 'Descargar', export: 'Exportar', apply: 'Aplicar', reset: 'Restablecer', search: 'Buscar',
      loading: 'Cargando...', processing: 'Procesando...', back: 'Atrás', next: 'Siguiente', previous: 'Anterior',
      done: 'Hecho', copy: 'Copiar', copied: 'Copiado', share: 'Compartir', confirm: 'Confirmar',
      all: 'Todos', grid: 'Cuadrícula', list: 'Lista', lightTheme: 'Claro', darkTheme: 'Oscuro',
      installApp: 'Instalar app', offlineMode: 'Modo sin conexión — todo permanece en tu dispositivo.',
      undo: 'Deshacer', redo: 'Rehacer', duplicate: 'Duplicar', rotate: 'Rotar', retake: 'Repetir', clear: 'Limpiar',
    },
    home: {
      headline: 'Escanea, restaura y edita PDFs en privado.',
      subtitle: 'Todo se procesa en tu dispositivo sin subidas, con recuperación de sesión y 39 herramientas PDF.',
      shortcuts: {
        scanDoc: 'Escanear documento', scanDocDesc: 'Recorte automático y corrección de sombras',
        scanBook: 'Escanear libro', scanBookDesc: 'Detección de doble página y división del lomo',
        scanPhoto: 'Escanear foto', scanPhotoDesc: 'Mejora de color y restauración de fotos',
        openPdf: 'Abrir PDF', openPdfDesc: 'Ver, buscar texto, zoom e imprimir',
        allTools: 'Todas las herramientas', allToolsDesc: '39 utilidades de edición, seguridad y conversión',
        recentDocs: 'Documentos recientes', recentDocsDesc: 'Carpetas, favoritos y duplicados',
      },
      recoveryBannerTitle: 'Sesión de escaneo sin terminar',
      restoreSession: 'Restaurar sesión',
      discardSession: 'Descartar',
      recentHeading: 'Documentos recientes',
      viewAll: 'Ver todos',
    },
    scanner: {
      titleDoc: 'Escáner de documentos', titleBook: 'Escáner de libros', titlePhoto: 'Escáner de fotos',
      modeSingle: 'Una página', modeTwoPage: 'Doble página', modeManual: 'Manual', modeBatch: 'Lote',
      startCamera: 'Abrir cámara', stopCamera: 'Cerrar cámara', capture: 'Capturar', autoCapture: 'Auto-captura',
      importImages: 'Importar imágenes', autoDetectEdges: 'Detectar bordes', autoDetectSpine: 'Detectar lomo',
      splitSpread: 'Dividir izquierda/derecha', applyToAll: 'Aplicar a todas',
      filters: { original: 'Original', color: 'Color', enhancedColor: 'Realzado', magicColor: 'Color Mágico', shadowRemoval: 'Quitar Sombras', grayscale: 'Escala de grises', bw: 'Blanco y negro', document: 'Documento' },
      exportTitle: 'Exportar escaneo', saveToLibrary: 'Guardar en biblioteca', downloadNow: 'Descargar',
    },
    tools: {
      title: 'Todas las herramientas PDF',
      searchPlaceholder: 'Buscar herramientas...',
      categories: { all: 'Todas (24)', editing: 'Edición (10)', optimization: 'Optimización (4)', security: 'Seguridad (3)', conversion: 'Conversión (7)' },
      runTool: 'Procesar archivo',
    },
    documents: { title: 'Documentos', newFolder: 'Nueva carpeta', findDuplicates: 'Buscar duplicados', sortName: 'Nombre', sortDate: 'Fecha', sortSize: 'Tamaño' },
    settings: { title: 'Ajustes', language: 'Idioma', appearance: 'Apariencia', storageTitle: 'Almacenamiento local', clearAllData: 'Borrar todos los datos' },
  },
  fr: {
    tagline: 'Boîte à outils PDF et scanner hors ligne',
    nav: { home: 'Accueil', scanner: 'Scanner', tools: 'Outils PDF', viewer: 'Lecteur PDF', documents: 'Documents', settings: 'Paramètres' },
    common: {
      open: 'Ouvrir', save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', rename: 'Renommer', close: 'Fermer',
      download: 'Télécharger', export: 'Exporter', apply: 'Appliquer', reset: 'Réinitialiser', search: 'Rechercher',
      loading: 'Chargement...', processing: 'Traitement...', back: 'Retour', next: 'Suivant', previous: 'Précédent',
      done: 'Terminé', copy: 'Copier', copied: 'Copié', share: 'Partager', confirm: 'Confirmer',
      all: 'Tout', grid: 'Grille', list: 'Liste', lightTheme: 'Clair', darkTheme: 'Sombre',
      installApp: 'Installer', offlineMode: 'Mode hors ligne — tout reste sur votre appareil.',
      undo: 'Annuler', redo: 'Rétablir', duplicate: 'Dupliquer', rotate: 'Pivoter', retake: 'Reprendre', clear: 'Effacer',
    },
    home: {
      headline: 'Numérisez et éditez vos PDF en toute confidentialité.',
      subtitle: 'Traitement 100 % local sans envoi, récupération de session instantanée et 39 outils PDF.',
      shortcuts: {
        scanDoc: 'Scanner un document', scanDocDesc: 'Recadrage auto et suppression des ombres',
        scanBook: 'Scanner un livre', scanBookDesc: 'Double page et séparation de la reliure',
        scanPhoto: 'Scanner une photo', scanPhotoDesc: 'Amélioration des couleurs et restauration',
        openPdf: 'Ouvrir un PDF', openPdfDesc: 'Lire, rechercher, zoomer et imprimer',
        allTools: 'Tous les outils PDF', allToolsDesc: '39 utilitaires d’édition, sécurité et conversion',
        recentDocs: 'Documents récents', recentDocsDesc: 'Dossiers, favoris et doublons',
      },
      recoveryBannerTitle: 'Session de scan interrompue',
      restoreSession: 'Restaurer la session',
      discardSession: 'Supprimer',
      recentHeading: 'Documents récents',
      viewAll: 'Voir tout',
    },
    scanner: {
      titleDoc: 'Scanner de documents', titleBook: 'Scanner de livres', titlePhoto: 'Scanner photo',
      modeSingle: 'Page simple', modeTwoPage: 'Double page', modeManual: 'Manuel', modeBatch: 'Lot',
      startCamera: 'Ouvrir la caméra', stopCamera: 'Fermer', capture: 'Capturer', autoCapture: 'Auto-capture',
      importImages: 'Importer des images', autoDetectEdges: 'Détecter les bords', autoDetectSpine: 'Détecter la reliure',
      splitSpread: 'Séparer gauche / droite', applyToAll: 'Appliquer à tout',
      filters: { original: 'Original', color: 'Couleur', enhancedColor: 'Amélioré', magicColor: 'Couleur Magique', shadowRemoval: 'Sans Ombres', grayscale: 'Niveaux de gris', bw: 'Noir et blanc', document: 'Document' },
      exportTitle: 'Exporter le scan', saveToLibrary: 'Enregistrer', downloadNow: 'Télécharger',
    },
    tools: {
      title: 'Tous les outils PDF',
      searchPlaceholder: 'Rechercher un outil...',
      categories: { all: 'Tous (24)', editing: 'Édition (10)', optimization: 'Optimisation (4)', security: 'Sécurité (3)', conversion: 'Conversion (7)' },
      runTool: 'Traiter le fichier',
    },
    documents: { title: 'Documents', newFolder: 'Nouveau dossier', findDuplicates: 'Doublons', sortName: 'Nom', sortDate: 'Date', sortSize: 'Taille' },
    settings: { title: 'Paramètres', language: 'Langue', appearance: 'Apparence', storageTitle: 'Stockage local', clearAllData: 'Effacer toutes les données' },
  },
  id: {
    tagline: 'Toolkit PDF & pemindai dokumen offline',
    nav: { home: 'Beranda', scanner: 'Pemindai', tools: 'Alat PDF', viewer: 'Penampil PDF', documents: 'Dokumen', settings: 'Pengaturan' },
    common: {
      open: 'Buka', save: 'Simpan', cancel: 'Batal', delete: 'Hapus', rename: 'Ubah nama', close: 'Tutup',
      download: 'Unduh', export: 'Ekspor', apply: 'Terapkan', reset: 'Reset', search: 'Cari',
      loading: 'Memuat...', processing: 'Memproses...', back: 'Kembali', next: 'Berikutnya', previous: 'Sebelumnya',
      done: 'Selesai', copy: 'Salin', copied: 'Disalin', share: 'Bagikan', confirm: 'Konfirmasi',
      all: 'Semua', grid: 'Kisi', list: 'Daftar', lightTheme: 'Terang', darkTheme: 'Gelap',
      installApp: 'Pasang Aplikasi', offlineMode: 'Mode offline — semua diproses di perangkat Anda.',
      undo: 'Urungkan', redo: 'Ulangi', duplicate: 'Duplikat', rotate: 'Putar', retake: 'Ulangi foto', clear: 'Bersihkan',
    },
    home: {
      headline: 'Pindai, pulihkan, dan edit PDF secara privat.',
      subtitle: 'Semua berjalan di perangkat Anda tanpa unggahan, pemulihan sesi otomatis, dan 39 alat PDF.',
      shortcuts: {
        scanDoc: 'Pindai Dokumen', scanDocDesc: 'Potong otomatis & bersihkan bayangan',
        scanBook: 'Pindai Buku', scanBookDesc: 'Deteksi dua halaman & pisah tengah',
        scanPhoto: 'Pindai Foto', scanPhotoDesc: 'Peningkatan warna & restorasi foto',
        openPdf: 'Buka PDF', openPdfDesc: 'Lihat, cari teks, zoom & cetak',
        allTools: 'Semua Alat PDF', allToolsDesc: '39 alat edit, optimasi, keamanan & konversi',
        recentDocs: 'Dokumen Terbaru', recentDocsDesc: 'Folder, favorit & deteksi duplikat',
      },
      recoveryBannerTitle: 'Sesi pindai belum selesai ditemukan',
      restoreSession: 'Pulihkan Sesi',
      discardSession: 'Buang',
      recentHeading: 'Dokumen Terbaru',
      viewAll: 'Lihat semua',
    },
    scanner: {
      titleDoc: 'Pemindai Dokumen', titleBook: 'Pemindai Buku', titlePhoto: 'Pemindai Foto',
      modeSingle: 'Satu Halaman', modeTwoPage: 'Dua Halaman', modeManual: 'Manual', modeBatch: 'Batch',
      startCamera: 'Buka Kamera', stopCamera: 'Tutup Kamera', capture: 'Ambil', autoCapture: 'Ambil Otomatis',
      importImages: 'Impor Gambar', autoDetectEdges: 'Deteksi Tepi', autoDetectSpine: 'Deteksi Tengah',
      splitSpread: 'Pisah Kiri & Kanan', applyToAll: 'Terapkan ke Semua',
      filters: { original: 'Asli', color: 'Warna', enhancedColor: 'Ditingkatkan', magicColor: 'Warna Ajaib', shadowRemoval: 'Hapus Bayangan', grayscale: 'Abu-abu', bw: 'Hitam Putih', document: 'Dokumen' },
      exportTitle: 'Ekspor Pindaian', saveToLibrary: 'Simpan ke Pustaka', downloadNow: 'Unduh',
    },
    tools: { title: 'Semua Alat PDF', searchPlaceholder: 'Cari alat PDF...', runTool: 'Proses File' },
    documents: { title: 'Dokumen', newFolder: 'Folder Baru', findDuplicates: 'Cek Duplikat', sortName: 'Nama', sortDate: 'Tanggal', sortSize: 'Ukuran' },
    settings: { title: 'Pengaturan', language: 'Bahasa', appearance: 'Tampilan', storageTitle: 'Penyimpanan Lokal', clearAllData: 'Hapus Semua Data' },
  },
  it: {
    tagline: 'Suite PDF e scanner offline',
    nav: { home: 'Home', scanner: 'Scanner', tools: 'Strumenti PDF', viewer: 'Lettore PDF', documents: 'Documenti', settings: 'Impostazioni' },
    common: {
      open: 'Apri', save: 'Salva', cancel: 'Annulla', delete: 'Elimina', rename: 'Rinomina', close: 'Chiudi',
      download: 'Scarica', export: 'Esporta', apply: 'Applica', reset: 'Ripristina', search: 'Cerca',
      loading: 'Caricamento...', processing: 'Elaborazione...', back: 'Indietro', next: 'Avanti', previous: 'Precedente',
      done: 'Fatto', copy: 'Copia', copied: 'Copiato', share: 'Condividi', confirm: 'Conferma',
      all: 'Tutti', grid: 'Griglia', list: 'Elenco', lightTheme: 'Chiaro', darkTheme: 'Scuro',
      installApp: 'Installa app', offlineMode: 'Modalità offline — tutto resta sul dispositivo.',
      undo: 'Annulla', redo: 'Ripeti', duplicate: 'Duplica', rotate: 'Ruota', retake: 'Riprova', clear: 'Pulisci',
    },
    home: {
      headline: 'Scansiona e modifica PDF in totale privacy.',
      subtitle: 'Tutto viene elaborato localmente senza caricamenti, con recupero sessione e 39 strumenti PDF.',
      shortcuts: {
        scanDoc: 'Scansiona documento', scanDocDesc: 'Ritaglio automatico e rimozione ombre',
        scanBook: 'Scansiona libro', scanBookDesc: 'Doppia pagina e divisione della rilegatura',
        scanPhoto: 'Scansiona foto', scanPhotoDesc: 'Miglioramento colore e restauro',
        openPdf: 'Apri PDF', openPdfDesc: 'Leggi, cerca testo, zoom e stampa',
        allTools: 'Tutti gli strumenti', allToolsDesc: '39 funzioni di modifica, sicurezza e conversione',
        recentDocs: 'Documenti recenti', recentDocsDesc: 'Cartelle, preferiti e duplicati',
      },
      recoveryBannerTitle: 'Sessione di scansione salvata',
      restoreSession: 'Ripristina sessione',
      discardSession: 'Elimina',
      recentHeading: 'Documenti recenti',
      viewAll: 'Vedi tutti',
    },
    scanner: {
      titleDoc: 'Scanner documenti', titleBook: 'Scanner libri', titlePhoto: 'Scanner foto',
      modeSingle: 'Pagina singola', modeTwoPage: 'Doppia pagina', modeManual: 'Manuale', modeBatch: 'Batch',
      startCamera: 'Apri fotocamera', stopCamera: 'Chiudi', capture: 'Scatta', autoCapture: 'Auto-scatto',
      importImages: 'Importa immagini', autoDetectEdges: 'Rileva bordi', autoDetectSpine: 'Rileva piega',
      splitSpread: 'Dividi sinistra/destra', applyToAll: 'Applica a tutte',
      filters: { original: 'Originale', color: 'Colore', enhancedColor: 'Ottimizzato', magicColor: 'Colore Magico', shadowRemoval: 'Rimuovi Ombre', grayscale: 'Scala di grigi', bw: 'Bianco e nero', document: 'Documento' },
      exportTitle: 'Esporta scansione', saveToLibrary: 'Salva nella libreria', downloadNow: 'Scarica',
    },
    tools: { title: 'Tutti gli strumenti PDF', searchPlaceholder: 'Cerca strumenti...', runTool: 'Elabora file' },
    documents: { title: 'Documenti', newFolder: 'Nuova cartella', findDuplicates: 'Trova duplicati', sortName: 'Nome', sortDate: 'Data', sortSize: 'Dimensione' },
    settings: { title: 'Impostazioni', language: 'Lingua', appearance: 'Aspetto', storageTitle: 'Memoria locale', clearAllData: 'Cancella tutti i dati' },
  },
  ja: {
    tagline: 'オフライン PDF ツール & スキャナー',
    nav: { home: 'ホーム', scanner: 'スキャナー', tools: 'PDFツール', viewer: 'PDFビューア', documents: 'ドキュメント', settings: '設定' },
    common: {
      open: '開く', save: '保存', cancel: 'キャンセル', delete: '削除', rename: '名前を変更', close: '閉じる',
      download: 'ダウンロード', export: '書き出し', apply: '適用', reset: 'リセット', search: '検索',
      loading: '読み込み中...', processing: '処理中...', back: '戻る', next: '次へ', previous: '前へ',
      done: '完了', copy: 'コピー', copied: 'コピーしました', share: '共有', confirm: '確認',
      all: 'すべて', grid: 'グリッド', list: 'リスト', lightTheme: 'ライト', darkTheme: 'ダーク',
      installApp: 'アプリをインストール', offlineMode: 'オフラインモード — 処理は端末内で完結します。',
      undo: '元に戻す', redo: 'やり直す', duplicate: '複製', rotate: '回転', retake: '撮り直し', clear: 'クリア',
    },
    home: {
      headline: 'PDFを安全にスキャン・補正・編集。',
      subtitle: 'すべての処理は端末内で完結。セッション自動復元と39のPDFツールを搭載。',
      shortcuts: {
        scanDoc: '書類をスキャン', scanDocDesc: '自動切り抜き・台形補正・影除去',
        scanBook: '本をスキャン', scanBookDesc: '見開き検出と左右ページ分割',
        scanPhoto: '写真をスキャン', scanPhotoDesc: '高画質スキャンと色調補正・修復',
        openPdf: 'PDFを開く', openPdfDesc: '閲覧・検索・拡大縮小・印刷',
        allTools: 'すべてのツール', allToolsDesc: '編集・最適化・セキュリティ・変換の39機能',
        recentDocs: '最近のファイル', recentDocsDesc: 'フォルダ整理・お気に入り・重複検出',
      },
      recoveryBannerTitle: '未完了のスキャンセッションがあります',
      restoreSession: 'セッションを復元',
      discardSession: '破棄',
      recentHeading: '最近のドキュメント',
      viewAll: 'すべて表示',
    },
    scanner: {
      titleDoc: 'ドキュメントスキャナー', titleBook: 'ブックスキャナー', titlePhoto: 'フォトスキャナー',
      modeSingle: '単ページ', modeTwoPage: '見開き', modeManual: '手動', modeBatch: '連続',
      startCamera: 'カメラを開く', stopCamera: 'カメラを閉じる', capture: '撮影', autoCapture: '自動撮影',
      importImages: '画像を取り込む', autoDetectEdges: '輪郭を自動検出', autoDetectSpine: '中央を検出',
      splitSpread: '左右に分割', applyToAll: '全ページに適用',
      filters: { original: 'オリジナル', color: 'カラー', enhancedColor: '鮮明カラー', magicColor: 'マジックカラー', shadowRemoval: '影を除去', grayscale: 'グレースケール', bw: '白黒', document: '文書モード' },
      exportTitle: 'スキャンを書き出し', saveToLibrary: 'ライブラリに保存', downloadNow: 'ダウンロード',
    },
    tools: { title: 'すべてのPDFツール', searchPlaceholder: 'ツールを検索...', runTool: '実行する' },
    documents: { title: 'ドキュメント', newFolder: '新規フォルダ', findDuplicates: '重複チェック', sortName: '名前', sortDate: '日付', sortSize: 'サイズ' },
    settings: { title: '設定', language: '言語', appearance: '外観', storageTitle: 'ローカルストレージ', clearAllData: '全データを削除' },
  },
  'pt-BR': {
    tagline: 'Ferramentas PDF e scanner offline',
    nav: { home: 'Início', scanner: 'Scanner', tools: 'Ferramentas', viewer: 'Leitor PDF', documents: 'Documentos', settings: 'Configurações' },
    common: {
      open: 'Abrir', save: 'Salvar', cancel: 'Cancelar', delete: 'Excluir', rename: 'Renomear', close: 'Fechar',
      download: 'Baixar', export: 'Exportar', apply: 'Aplicar', reset: 'Redefinir', search: 'Buscar',
      loading: 'Carregando...', processing: 'Processando...', back: 'Voltar', next: 'Próximo', previous: 'Anterior',
      done: 'Concluído', copy: 'Copiar', copied: 'Copiado', share: 'Compartilhar', confirm: 'Confirmar',
      all: 'Todos', grid: 'Grade', list: 'Lista', lightTheme: 'Claro', darkTheme: 'Escuro',
      installApp: 'Instalar app', offlineMode: 'Modo offline — tudo fica no seu dispositivo.',
      undo: 'Desfazer', redo: 'Refazer', duplicate: 'Duplicar', rotate: 'Girar', retake: 'Refazer foto', clear: 'Limpar',
    },
    home: {
      headline: 'Digitalize e edite PDFs com privacidade.',
      subtitle: 'Tudo roda no seu dispositivo sem uploads, com recuperação de sessão e 39 ferramentas PDF.',
      shortcuts: {
        scanDoc: 'Digitalizar Documento', scanDocDesc: 'Recorte automático e remoção de sombras',
        scanBook: 'Digitalizar Livro', scanBookDesc: 'Página dupla e divisão da lombada',
        scanPhoto: 'Digitalizar Foto', scanPhotoDesc: 'Realce de cor e restauração de fotos',
        openPdf: 'Abrir PDF', openPdfDesc: 'Ler, buscar texto, zoom e imprimir',
        allTools: 'Todas as Ferramentas', allToolsDesc: '39 utilitários de edição, segurança e conversão',
        recentDocs: 'Documentos Recentes', recentDocsDesc: 'Pastas, favoritos e duplicados',
      },
      recoveryBannerTitle: 'Sessão de digitalização encontrada',
      restoreSession: 'Restaurar Sessão',
      discardSession: 'Descartar',
      recentHeading: 'Documentos Recentes',
      viewAll: 'Ver todos',
    },
    scanner: {
      titleDoc: 'Scanner de Documentos', titleBook: 'Scanner de Livros', titlePhoto: 'Scanner de Fotos',
      modeSingle: 'Página Única', modeTwoPage: 'Página Dupla', modeManual: 'Manual', modeBatch: 'Lote',
      startCamera: 'Abrir Câmera', stopCamera: 'Fechar Câmera', capture: 'Capturar', autoCapture: 'Auto-captura',
      importImages: 'Importar Imagens', autoDetectEdges: 'Detectar Bordas', autoDetectSpine: 'Detectar Lombada',
      splitSpread: 'Dividir Esquerda e Direita', applyToAll: 'Aplicar a Todas',
      filters: { original: 'Original', color: 'Cor', enhancedColor: 'Realçada', magicColor: 'Cor Mágica', shadowRemoval: 'Remover Sombras', grayscale: 'Escala de cinza', bw: 'Preto e Branco', document: 'Documento' },
      exportTitle: 'Exportar Scan', saveToLibrary: 'Salvar na Biblioteca', downloadNow: 'Baixar',
    },
    tools: { title: 'Todas as Ferramentas PDF', searchPlaceholder: 'Buscar ferramentas...', runTool: 'Processar arquivo' },
    documents: { title: 'Documentos', newFolder: 'Nova Pasta', findDuplicates: 'Verificar Duplicados', sortName: 'Nome', sortDate: 'Data', sortSize: 'Tamanho' },
    settings: { title: 'Configurações', language: 'Idioma', appearance: 'Aparência', storageTitle: 'Armazenamento Local', clearAllData: 'Limpar Todos os Dados' },
  },
  'zh-CN': {
    tagline: '离线 PDF 工具箱与文档扫描仪',
    nav: { home: '首页', scanner: '扫描仪', tools: 'PDF 工具', viewer: 'PDF 阅读器', documents: '文档', settings: '设置' },
    common: {
      open: '打开', save: '保存', cancel: '取消', delete: '删除', rename: '重命名', close: '关闭',
      download: '下载', export: '导出', apply: '应用', reset: '重置', search: '搜索',
      loading: '加载中...', processing: '处理中...', back: '返回', next: '下一页', previous: '上一页',
      done: '完成', copy: '复制', copied: '已复制', share: '分享', confirm: '确认',
      all: '全部', grid: '网格', list: '列表', lightTheme: '浅色', darkTheme: '深色',
      installApp: '安装应用', offlineMode: '离线模式 — 所有处理均在本地设备完成。',
      undo: '撤销', redo: '重做', duplicate: '复制页面', rotate: '旋转', retake: '重拍', clear: '清空',
    },
    home: {
      headline: '在本地安全扫描、修复与编辑 PDF。',
      subtitle: '所有操作均在您的设备离线完成，零上传，支持扫描会话自动恢复与 39 项 PDF 工具。',
      shortcuts: {
        scanDoc: '扫描文档', scanDocDesc: '自动裁边、透视校正与去阴影',
        scanBook: '扫描书籍', scanBookDesc: '双页识别与中缝自动拆分',
        scanPhoto: '扫描照片', scanPhotoDesc: '色彩增强与老照片修复',
        openPdf: '打开 PDF', openPdfDesc: '阅读、搜索文本、缩放与打印',
        allTools: '全部 PDF 工具', allToolsDesc: '39 项编辑、优化、安全与转换工具',
        recentDocs: '最近文档', recentDocsDesc: '文件夹、收藏与重复文件检测',
      },
      recoveryBannerTitle: '发现未完成的扫描会话',
      restoreSession: '恢复会话',
      discardSession: '丢弃',
      recentHeading: '最近文档',
      viewAll: '查看全部',
    },
    scanner: {
      titleDoc: '文档扫描仪', titleBook: '书籍扫描仪', titlePhoto: '照片扫描仪',
      modeSingle: '单页模式', modeTwoPage: '双页书籍', modeManual: '手动', modeBatch: '批量',
      startCamera: '打开相机', stopCamera: '关闭相机', capture: '拍摄', autoCapture: '自动拍摄',
      importImages: '导入图片', autoDetectEdges: '自动检测边缘', autoDetectSpine: '检测中缝',
      splitSpread: '拆分为左右页', applyToAll: '应用到全部页面',
      filters: { original: '原图', color: '彩色', enhancedColor: '增强彩色', magicColor: '魔法色彩', shadowRemoval: '去阴影', grayscale: '灰度', bw: '黑白文档', document: '文档增强' },
      exportTitle: '导出扫描件', saveToLibrary: '保存到文档库', downloadNow: '下载',
    },
    tools: { title: '全部 PDF 工具', searchPlaceholder: '搜索 PDF 工具...', runTool: '开始处理' },
    documents: { title: '文档库', newFolder: '新建文件夹', findDuplicates: '查重', sortName: '名称', sortDate: '日期', sortSize: '大小' },
    settings: { title: '设置', language: '语言', appearance: '外观', storageTitle: '本地存储', clearAllData: '清除所有数据' },
  },
};

function deepMerge<T extends Record<string, any>>(base: T, patch: DeepPartial<T>): T {
  const result: Record<string, any> = { ...base };
  for (const key of Object.keys(patch)) {
    const pv = (patch as Record<string, any>)[key];
    const bv = base[key];
    if (pv && typeof pv === 'object' && !Array.isArray(pv) && bv && typeof bv === 'object') {
      result[key] = deepMerge(bv, pv);
    } else if (pv !== undefined) {
      result[key] = pv;
    }
  }
  return result as T;
}

export function getTranslations(locale: LocaleCode): TranslationStrings {
  if (locale === 'en') return en;
  if (locale === 'ta') return ta;
  const patch = partialLocales[locale];
  if (!patch) return en;
  return deepMerge(en, patch);
}

export function detectSystemLocale(): LocaleCode {
  if (typeof navigator === 'undefined') return 'en';
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const l = raw.toLowerCase();
    if (l.startsWith('ta')) return 'ta';
    if (l.startsWith('hi')) return 'hi';
    if (l.startsWith('de')) return 'de';
    if (l.startsWith('es')) return 'es';
    if (l.startsWith('fr')) return 'fr';
    if (l.startsWith('id')) return 'id';
    if (l.startsWith('it')) return 'it';
    if (l.startsWith('ja')) return 'ja';
    if (l === 'pt-br' || l.startsWith('pt')) return 'pt-BR';
    if (l.startsWith('zh')) return 'zh-CN';
    if (l.startsWith('en')) return 'en';
  }
  return 'en';
}
