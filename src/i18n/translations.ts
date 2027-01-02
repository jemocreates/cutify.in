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
      openPdfFile: string;
      openPdfFileDesc: string;
      openPdf: string;
      openPdfDesc: string;
      allTools: string;
      allToolsDesc: string;
      recentDocsDesc: string;
    };
    recoveryBannerTitle: string;
    recoveryBannerDesc: string;
    restoreSession: string;
    discardSession: string;
    recentHeading: string;
    emptyRecent: string;
    viewAll: string;
    recentMenuLabel: string;
    viewAllOption: string;
    privacyNote: string;
  };
  scanner: {
    titleDoc: string;
    titleBook: string;
    titlePhoto: string;
    moreModesLabel: string;
    modeSingle: string;
    modeTwoPage: string;
    modeManual: string;
    modeBatch: string;
    batchModeLabel: string;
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
    cameraPermissionBlockedDesc: string;
    openAppSettings: string;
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
    selectPdfFirst: string;
    useLibraryDoc: string;
    runTool: string;
    processingDone: string;
    items: Record<string, { name: string; desc: string }>;
    params: {
      pageRange: string;
      pageRangeHint: string;
      watermarkText: string;
      watermarkOpacity: string;
      position: string;
      startNumber: string;
      password: string;
      unlockNotice: string;
      signatureDraw: string;
      signatureType: string;
      signatureClear: string;
      signaturePage: string;
      extractedText: string;
    };
    organize: {
      renderingThumbs: string;
      selectAll: string;
      clearSelection: string;
      rotateSelected: string;
      rotateAll: string;
      deleteSelected: string;
      resetOrder: string;
      dragHint: string;
      cannotDeleteAll: string;
      saveOrganized: string;
      pageLabel: string;
    };
    pdfToImages: {
      formatLabel: string;
      jpgDesc: string;
      pngDesc: string;
      renderScaleLabel: string;
      qualityLabel: string;
      convertBtn: string;
      rendering: string;
      downloadZip: string;
      saveZipLibrary: string;
      shareZip: string;
      saveImageLibrary: string;
    };
    imageConverter: {
      detectedSource: string;
      targetFormat: string;
      qualityLabel: string;
      backgroundLabel: string;
      transparentHint: string;
      resizeLabel: string;
      resizeOriginal: string;
      convertBtn: string;
      converting: string;
      wrongImage: string;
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
    readOnlyBadge: string;
    basicEditBadge: string;
    offlinePdfBadge: string;
    downloadOnlyBadge: string;
    pdfTools: string;
    activePdfReady: string;
    badgePdfMode: string;
    badgeDocxMode: string;
    badgeXlsxMode: string;
    badgeCsvMode: string;
    badgeTxtMode: string;
    docxNoticeTitle: string;
    docxNoticeBody: string;
    docxWords: string;
    docxConverting: string;
    docxSearchPlaceholder: string;
    docxPrevMatch: string;
    docxNextMatch: string;
    docxSaveTxt: string;
    docxExportTxt: string;
    docxEmpty: string;
    docxLoadError: string;
    docxConversionNotes: string;
    docxMoreMatches: string;
    txtNoticeTitle: string;
    txtNoticeBody: string;
    txtSearchPlaceholder: string;
    txtWords: string;
    txtChars: string;
    txtSaveCopy: string;
    txtLoadError: string;
    txtEmpty: string;
    sheetNoticeXlsxTitle: string;
    sheetNoticeXlsxBody: string;
    sheetNoticeCsvTitle: string;
    sheetNoticeCsvBody: string;
    sheetTruncatedCols: string;
    sheetCsvActiveOnly: string;
    sheetParsing: string;
    sheetEmptyError: string;
    sheetTooLargeError: string;
    sheetNoSheetsError: string;
    sheetLoadError: string;
    sheetSearchPlaceholder: string;
    sheetAddRow: string;
    sheetDeleteRow: string;
    sheetKeepOneRow: string;
    sheetSaveCopy: string;
    sheetUnsaved: string;
    sheetUnsavedMulti: string;
    sheetRowsCols: string;
    unsavedTitle: string;
    unsavedMessage: string;
    unsavedDiscard: string;
    unsavedStay: string;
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
    favoritesTitle: string;
    recentTitle: string;
    recentMenuLabel: string;
    viewAllRecent: string;
    showLessRecent: string;
    addFavorite: string;
    removeFavorite: string;
    backToHub: string;
    offlineCatalogNote: string;
    onlineCatalogNote: string;
    onlineOnlyTag: string;
    advancedTitle: string;
    advancedDesc: string;
    essentialsNote: string;
    categories: {
      'pdf-essentials': string;
      'image-tools': string;
      'doc-conversion': string;
      'file-viewer': string;
    };
    items: {
      'pdf-compress': { name: string; desc: string };
      'image-compress': { name: string; desc: string };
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
    viewer: 'File Viewer',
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
    subtitle: 'Everything runs directly on your device with zero uploads, instant session recovery, and {count} built-in tools.',
    shortcuts: {
      scanDoc: 'Scanner',
      scanDocDesc: 'Scan documents & photos with auto-crop, shadow cleanup & filters',
      scanBook: 'Scan Book',
      scanBookDesc: 'Two-page spread detection & center spine splitting',
      openPdfFile: 'Open PDF',
      openPdfFileDesc: 'Pick a PDF file from your device and open it directly',
      openPdf: 'Open File',
      openPdfDesc: 'View PDF, DOCX, XLSX, CSV & TXT offline, search & print',
      allTools: 'All Tools',
      allToolsDesc: '{count} essential & advanced PDF, image, and conversion tools',
      recentDocsDesc: 'Browse folders, favourites, OCR text & duplicates',
    },
    recoveryBannerTitle: 'Unfinished scan session found',
    recoveryBannerDesc: 'Your previously captured pages were saved safely to local storage.',
    restoreSession: 'Restore Session',
    discardSession: 'Discard',
    recentHeading: 'Recent Documents',
    emptyRecent: 'No documents saved yet. Scan a page or upload a PDF to get started.',
    viewAll: 'View all documents',
    recentMenuLabel: 'Recent documents options',
    viewAllOption: 'View All',
    privacyNote: '100% offline processing · No account required · Files stay in local browser storage',
  },
  scanner: {
    titleDoc: 'Document Scanner',
    titleBook: 'Book Scanner',
    titlePhoto: 'Photo Scanner',
    moreModesLabel: 'More scanner modes',
    modeSingle: 'Single Page',
    modeTwoPage: 'Two-Page Spread',
    modeManual: 'Manual',
    modeBatch: 'Batch',
    batchModeLabel: 'Batch mode',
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
    cameraPermissionBlockedDesc: 'Camera permission is turned off. Open Android App Settings → Permissions to allow Camera, or import images from your device.',
    openAppSettings: 'Open App Settings',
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
    selectPdfFirst: 'Upload a PDF or choose one from your Documents library.',
    useLibraryDoc: 'Choose from Library',
    runTool: 'Process File',
    processingDone: 'Processing complete',
    items: {
      merge: { name: 'Merge PDF', desc: 'Combine multiple PDFs into a single document.' },
      split: { name: 'Split PDF', desc: 'Extract a page range into a new PDF file.' },
      'organize-pages': {
        name: 'Organize PDF Pages',
        desc: 'Select, delete, drag-reorder, and rotate PDF pages with thumbnails.',
      },
      signature: { name: 'Digital Signature', desc: 'Draw or type a signature and stamp it onto any page.' },
      watermark: { name: 'Watermark', desc: 'Add translucent diagonal text across every page.' },
      'page-numbers': { name: 'Page Numbers', desc: 'Insert formatted page numbering in header or footer.' },
      compress: { name: 'Compress', desc: 'Shrink PDF, JPG, PNG, and WebP files with target-size control.' },
      grayscale: { name: 'Grayscale', desc: 'Convert every page to crisp monochrome grayscale.' },
      unlock: { name: 'Unlock PDF', desc: 'Decrypt an AES-256 vault or open a password PDF.' },
      convert: { name: 'Convert', desc: 'Convert PDFs to Word, Excel, PowerPoint, and images.' },
      'pdf-to-image': {
        name: 'PDF to Images',
        desc: 'Export PDF pages as JPG or PNG images individually or as a ZIP bundle.',
      },
      'image-to-pdf': { name: 'Image to PDF', desc: 'Bundle one or more images into a clean PDF.' },
      'image-converter': {
        name: 'Image Converter',
        desc: 'Convert between JPG, PNG, and WebP with transparency and resize options.',
      },
      'pdf-to-text': { name: 'PDF to Text', desc: 'Extract searchable plain text from every page.' },
      'pdf-redact-crop': { name: 'PDF Redact & Crop', desc: 'Blackout sensitive text regions or trim page margins offline.' },
      'image-editor': { name: 'Image Resize & Crop', desc: 'Crop, resize, rotate, flip, and blur sensitive areas offline.' },
    },
    params: {
      pageRange: 'Page Range',
      pageRangeHint: 'e.g. 1-3, 5',
      watermarkText: 'Watermark Text',
      watermarkOpacity: 'Opacity',
      position: 'Position',
      startNumber: 'Start Number',
      password: 'Password',
      unlockNotice: 'Supports Cutify .pkvault AES-256 containers and password-protected PDF files.',
      signatureDraw: 'Draw',
      signatureType: 'Type',
      signatureClear: 'Clear',
      signaturePage: 'Target Page',
      extractedText: 'Extracted Text',
    },
    organize: {
      renderingThumbs: 'Rendering previews',
      selectAll: 'Select All',
      clearSelection: 'Clear Selection',
      rotateSelected: 'Rotate +90°',
      rotateAll: 'Rotate All +90°',
      deleteSelected: 'Delete Selected',
      resetOrder: 'Reset',
      dragHint: 'Tap to select · Drag cards or use arrows to reorder pages.',
      cannotDeleteAll: 'At least one page must remain in the PDF.',
      saveOrganized: 'Build Organized PDF',
      pageLabel: 'Page',
    },
    pdfToImages: {
      formatLabel: 'Output Image Format',
      jpgDesc: 'Compact photos & notes (with quality control)',
      pngDesc: 'Lossless sharp text & diagrams',
      renderScaleLabel: 'Render Resolution',
      qualityLabel: 'JPG Quality',
      convertBtn: 'Render Pages to Images',
      rendering: 'Rendering...',
      downloadZip: 'Download ZIP',
      saveZipLibrary: 'Save ZIP to Library',
      shareZip: 'Share ZIP',
      saveImageLibrary: 'Save',
    },
    imageConverter: {
      detectedSource: 'Source',
      targetFormat: 'Target Format',
      qualityLabel: 'Output Quality',
      backgroundLabel: 'JPG Background Fill (for transparent PNG/WebP)',
      transparentHint: 'Transparency is preserved when exporting to PNG or WebP.',
      resizeLabel: 'Max Dimension (optional)',
      resizeOriginal: 'Keep original dimensions',
      convertBtn: 'Convert Image',
      converting: 'Converting...',
      wrongImage: 'Please choose a valid JPG, PNG, or WebP image file.',
    },
  },
  viewer: {
    title: 'File Viewer',
    emptyTitle: 'Open a file to view',
    emptyDesc: 'Select a PDF, DOCX, XLSX, CSV, or TXT file from your device or pick a recent document from your library.',
    openLocalPdf: 'Open File',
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
    readOnlyBadge: 'Read-only preview',
    basicEditBadge: 'Basic offline editing',
    offlinePdfBadge: 'Offline PDF reader',
    downloadOnlyBadge: 'Download / share only',
    pdfTools: 'PDF Tools',
    activePdfReady: 'Active PDF ready for tools:',
    badgePdfMode: 'View · Search · Bookmarks',
    badgeDocxMode: 'Offline Read-Only',
    badgeXlsxMode: 'Multi-Sheet · Basic Edit',
    badgeCsvMode: 'View · Basic Edit',
    badgeTxtMode: 'Offline Text Reader',
    docxNoticeTitle: 'Read-only offline preview.',
    docxNoticeBody: 'Your original .docx file is never modified. Complex Word layout, charts, comments, and headers may differ from Microsoft Word.',
    docxWords: 'words',
    docxConverting: 'Converting DOCX locally on your device...',
    docxSearchPlaceholder: 'Find text in document...',
    docxPrevMatch: 'Previous match',
    docxNextMatch: 'Next match',
    docxSaveTxt: 'Save .txt Copy',
    docxExportTxt: 'Export .txt',
    docxEmpty: '(This document has no readable text content.)',
    docxLoadError: 'Could not read this DOCX file offline. It may be corrupted, password-protected, or saved in an unsupported Word format.',
    docxConversionNotes: 'Conversion notes',
    docxMoreMatches: 'Showing first {n} matches',
    txtNoticeTitle: 'Read-only offline text.',
    txtNoticeBody: 'Plain text preview saved locally on your device. Original file is never modified.',
    txtSearchPlaceholder: 'Find text...',
    txtWords: 'words',
    txtChars: 'chars',
    txtSaveCopy: 'Save Copy',
    txtLoadError: 'Could not read this text file offline.',
    txtEmpty: '(This text file is empty.)',
    sheetNoticeXlsxTitle: 'Basic offline editing.',
    sheetNoticeXlsxBody: 'Your original file is protected—saving exports a new copy. Exporting as .xlsx removes rich styling, charts, and macros.',
    sheetNoticeCsvTitle: 'Offline CSV editing.',
    sheetNoticeCsvBody: 'Your original file is protected—saving creates a new copy in your library or downloads.',
    sheetTruncatedCols: 'Showing first {shown} of {total} columns for smooth mobile performance. All {total} columns are preserved when saving or exporting.',
    sheetCsvActiveOnly: 'CSV export includes only the active sheet: {sheet}',
    sheetParsing: 'Parsing spreadsheet locally on your device...',
    sheetEmptyError: 'This spreadsheet file is empty.',
    sheetTooLargeError: 'This file exceeds the 50 MB offline preview limit.',
    sheetNoSheetsError: 'No worksheets were found in this file.',
    sheetLoadError: 'Could not read this spreadsheet offline. It may be corrupted or encrypted.',
    sheetSearchPlaceholder: 'Filter rows in active sheet...',
    sheetAddRow: 'Add Row',
    sheetDeleteRow: 'Delete Row',
    sheetKeepOneRow: 'Keep at least one row in the sheet.',
    sheetSaveCopy: 'Save Copy',
    sheetUnsaved: 'Unsaved edits',
    sheetUnsavedMulti: 'Unsaved edits ({n} sheets)',
    sheetRowsCols: '{rows} rows · {cols} cols',
    unsavedTitle: 'Discard unsaved edits?',
    unsavedMessage: 'You have unsaved spreadsheet changes. Leaving now will discard them.',
    unsavedDiscard: 'Discard & Leave',
    unsavedStay: 'Stay Here',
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
    favoritesTitle: 'Favourite Tools',
    recentTitle: 'Recently Used',
    recentMenuLabel: 'Recent tools options',
    viewAllRecent: 'View All',
    showLessRecent: 'Show Less',
    addFavorite: 'Add to favourites',
    removeFavorite: 'Remove from favourites',
    backToHub: 'All Tools',
    offlineCatalogNote: 'offline tools ready · Online-only tools appear when connected',
    onlineCatalogNote: 'offline tools ready',
    onlineOnlyTag: 'Online',
    advancedTitle: 'Advanced Tools',
    advancedDesc: 'Specialist PDF conversions, redaction, watermarking, and decryption tools.',
    essentialsNote: 'essential',
    categories: {
      'pdf-essentials': 'PDF Essentials',
      'image-tools': 'Image Tools',
      'doc-conversion': 'Document Conversion',
      'file-viewer': 'File Viewer',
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
    viewer: 'கோப்பு காட்சி',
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
    subtitle: 'அனைத்தும் உங்கள் சாதனத்திலேயே ஆஃப்லைனில் இயங்கும் — பதிவேற்றம் இல்லை, உடனடி அமர்வு மீட்பு மற்றும் {count} கருவிகள்.',
    shortcuts: {
      scanDoc: 'ஸ்கேனர்',
      scanDocDesc: 'ஆவணங்கள் & புகைப்படங்களைத் தானியங்கி வெட்டு & நிழல் நீக்கத்துடன் ஸ்கேன் செய்யுங்கள்',
      scanBook: 'புத்தகம் ஸ்கேன்',
      scanBookDesc: 'இரட்டைப் பக்க கண்டறிதல் & நடுப்பகுதி பிரிப்பு',
      openPdfFile: 'PDF திற',
      openPdfFileDesc: 'உங்கள் சாதனத்திலிருந்து PDF கோப்பைத் தேர்ந்து உடனே திறக்கவும்',
      openPdf: 'கோப்பைத் திற',
      openPdfDesc: 'PDF, DOCX, XLSX, CSV & TXT ஆஃப்லைனில் படிக்க, தேட & அச்சிட',
      allTools: 'அனைத்து கருவிகள்',
      allToolsDesc: '{count} மாணவர் PDF, படம் & மாற்றுக் கருவிகள்',
      recentDocsDesc: 'கோப்புறைகள், பிடித்தவை, OCR உரை & நகல்கள்',
    },
    recoveryBannerTitle: 'முடிவடையாத ஸ்கேன் அமர்வு கண்டறியப்பட்டது',
    recoveryBannerDesc: 'நீங்கள் முன்பு ஸ்கேன் செய்த பக்கங்கள் சாதனத்தின் உள்ளூர் சேமிப்பில் பாதுகாப்பாக உள்ளன.',
    restoreSession: 'அமர்வை மீட்டெடு',
    discardSession: 'கைவிடு',
    recentHeading: 'சமீபத்திய ஆவணங்கள்',
    emptyRecent: 'இன்னும் ஆவணங்கள் சேமிக்கப்படவில்லை. தொடங்க ஸ்கேன் செய்யுங்கள் அல்லது PDF பதிவேற்றுங்கள்.',
    viewAll: 'அனைத்து ஆவணங்களையும் காண்க',
    recentMenuLabel: 'சமீபத்திய ஆவண விருப்பங்கள்',
    viewAllOption: 'அனைத்தையும் காட்டு',
    privacyNote: '100% ஆஃப்லைன் செயலாக்கம் · கணக்கு தேவையில்லை · கோப்புகள் உங்கள் சாதனத்திலேயே இருக்கும்',
  },
  scanner: {
    titleDoc: 'ஆவண ஸ்கேனர்',
    titleBook: 'புத்தக ஸ்கேனர்',
    titlePhoto: 'புகைப்பட ஸ்கேனர்',
    moreModesLabel: 'மேலும் ஸ்கேனர் முறைகள்',
    modeSingle: 'ஒற்றைப் பக்கம்',
    modeTwoPage: 'இரட்டைப் பக்கம்',
    modeManual: 'கையேடு',
    modeBatch: 'தொகுப்பு',
    batchModeLabel: 'தொகுப்பு முறை',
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
    cameraPermissionBlockedDesc: 'கேமரா அனுமதி முடக்கப்பட்டுள்ளது. Android App Settings → Permissions வழியாக கேமராவை அனுமதிக்கவும் அல்லது படங்களை இறக்குமதி செய்யவும்.',
    openAppSettings: 'ஆப் அமைப்புகளைத் திற',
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
    selectPdfFirst: 'PDF கோப்பைப் பதிவேற்றவும் அல்லது நூலகத்திலிருந்து தேர்ந்தெடுக்கவும்.',
    useLibraryDoc: 'நூலகத்திலிருந்து எடு',
    runTool: 'கோப்பைச் செயலாக்கு',
    processingDone: 'செயலாக்கம் முடிந்தது',
    items: {
      merge: { name: 'PDF இணை', desc: 'பல PDF கோப்புகளை ஒரே ஆவணமாக இணைக்கவும்.' },
      split: { name: 'PDF பிரி', desc: 'குறிப்பிட்ட பக்கங்களைப் புதிய PDF கோப்பாகப் பிரிக்கவும்.' },
      'organize-pages': {
        name: 'PDF பக்கங்களை ஒழுங்கமை',
        desc: 'சிறுபடங்களுடன் பக்கங்களைத் தேர்ந்தெடுக்கவும், நீக்கவும், வரிசைப்படுத்தவும் & சுழற்றவும்.',
      },
      signature: { name: 'டிஜிட்டல் கையொப்பம்', desc: 'கையொப்பத்தை வரைந்து அல்லது தட்டச்சு செய்து எந்தப் பக்கத்திலும் சேர்க்கவும்.' },
      watermark: { name: 'வாட்டர்மார்க்', desc: 'ஒவ்வொரு பக்கத்திலும் மெல்லிய சாய்வு உரையைச் சேர்க்கவும்.' },
      'page-numbers': { name: 'பக்க எண்கள்', desc: 'மேல் அல்லது கீழ் பகுதியில் பக்க எண்களைச் சேர்க்கவும்.' },
      compress: { name: 'சுருக்கு', desc: 'PDF, JPG, PNG, WebP கோப்புகளை இலக்கு அளவிற்கு ஏற்பச் சுருக்கவும்.' },
      grayscale: { name: 'சாம்பல் நிறம்', desc: 'அனைத்துப் பக்கங்களையும் தெளிவான கருப்பு-வெள்ளை சாம்பல் நிறமாக மாற்றவும்.' },
      unlock: { name: 'PDF திற', desc: 'AES-256 பெட்டகம் அல்லது கடவுச்சொல் கொண்ட PDF ஐத் திறக்கவும்.' },
      convert: { name: 'மாற்று', desc: 'PDF ஐ Word, Excel, PowerPoint மற்றும் பட வடிவங்களுக்கு மாற்றவும்.' },
      'pdf-to-image': {
        name: 'PDF → படங்கள்',
        desc: 'பக்கங்களைத் தனித்தனி JPG/PNG படங்களாகவோ ZIP தொகுப்பாகவோ ஏற்றுமதி செய்யவும்.',
      },
      'image-to-pdf': { name: 'படம் → PDF', desc: 'ஒன்று அல்லது அதற்கு மேற்பட்ட படங்களை PDF கோப்பாக இணைக்கவும்.' },
      'image-converter': {
        name: 'பட வடிவ மாற்றி',
        desc: 'JPG, PNG மற்றும் WebP படங்களைத் தெளிவு மற்றும் அளவு விருப்பங்களுடன் மாற்றவும்.',
      },
      'pdf-to-text': { name: 'PDF → உரை', desc: 'ஒவ்வொரு பக்கத்திலிருந்தும் தேடக்கூடிய சாதாரண உரையைப் பிரித்தெடுக்கவும்.' },
      'pdf-redact-crop': { name: 'PDF மறை & வெட்டு', desc: 'ரகசியப் பகுதிகளைக் கருப்பாக்கி மறைக்கவும் அல்லது பக்க ஓரங்களை வெட்டவும்.' },
      'image-editor': { name: 'படம் அளவு & வெட்டு', desc: 'படங்களை ஆஃப்லைனில் வெட்டவும், அளவிடவும், சுழற்றவும் & மங்கலாக்கவும்.' },
    },
    params: {
      pageRange: 'பக்க வரம்பு',
      pageRangeHint: 'எ.கா: 1-3, 5',
      watermarkText: 'வாட்டர்மார்க் உரை',
      watermarkOpacity: 'தெளிவு நிலை',
      position: 'இடம்',
      startNumber: 'தொடக்க எண்',
      password: 'கடவுச்சொல்',
      unlockNotice: 'Cutify .pkvault AES-256 கோப்புகளையும் கடவுச்சொல் பாதுகாத்த PDF கோப்புகளையும் ஆதரிக்கிறது.',
      signatureDraw: 'வரைக',
      signatureType: 'தட்டச்சு',
      signatureClear: 'அழி',
      signaturePage: 'சேர்க்க வேண்டிய பக்கம்',
      extractedText: 'எடுக்கப்பட்ட உரை',
    },
    organize: {
      renderingThumbs: 'சிறுபடங்கள் ஏற்றப்படுகின்றன',
      selectAll: 'அனைத்தையும் தேர்ந்தெடு',
      clearSelection: 'தேர்வை அழி',
      rotateSelected: '+90° சுழற்று',
      rotateAll: 'அனைத்தையும் +90° சுழற்று',
      deleteSelected: 'தேர்ந்தெடுத்ததை நீக்கு',
      resetOrder: 'மீட்டமை',
      dragHint: 'தேர்ந்தெடுக்கத் தட்டவும் · வரிசை மாற்ற அட்டைகளை இழுக்கவும் அல்லது அம்புகளைப் பயன்படுத்தவும்.',
      cannotDeleteAll: 'PDF இல் குறைந்தது ஒரு பக்கமாவது இருக்க வேண்டும்.',
      saveOrganized: 'புதிய PDF உருவாக்கு',
      pageLabel: 'பக்கம்',
    },
    pdfToImages: {
      formatLabel: 'வெளியீட்டுப் பட வடிவம்',
      jpgDesc: 'சிறிய அளவுப் படங்கள் (தரக் கட்டுப்பாட்டுடன்)',
      pngDesc: 'இழப்பற்ற தெளிவான உரை & வரைபடங்கள்',
      renderScaleLabel: 'படத் தெளிவு',
      qualityLabel: 'JPG தரம்',
      convertBtn: 'பக்கங்களைப் படங்களாக மாற்று',
      rendering: 'மாற்றப்படுகிறது...',
      downloadZip: 'ZIP பதிவிறக்கு',
      saveZipLibrary: 'ZIP நூலகத்தில் சேமி',
      shareZip: 'ZIP பகிர்',
      saveImageLibrary: 'சேமி',
    },
    imageConverter: {
      detectedSource: 'மூலம்',
      targetFormat: 'இலக்கு வடிவம்',
      qualityLabel: 'வெளியீட்டுத் தரம்',
      backgroundLabel: 'JPG பின்னணி நிறம் (வெளிப்படையான PNG/WebP க்கு)',
      transparentHint: 'PNG அல்லது WebP வடிவங்களில் வெளிப்படைத்தன்மை பாதுகாக்கப்படும்.',
      resizeLabel: 'அதிகபட்ச பரிமாணம் (விருப்பம்)',
      resizeOriginal: 'மூல அளவைப் பாதுகா',
      convertBtn: 'படத்தை மாற்று',
      converting: 'மாற்றப்படுகிறது...',
      wrongImage: 'சரியான JPG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.',
    },
  },
  viewer: {
    title: 'கோப்பு பார்வையாளர்',
    emptyTitle: 'பார்க்க ஒரு கோப்பைத் திறக்கவும்',
    emptyDesc: 'சாதனத்திலிருந்து PDF, DOCX, XLSX, CSV அல்லது TXT கோப்பைத் தேர்ந்தெடுக்கவும் அல்லது சமீபத்திய ஆவணத்தைத் திறக்கவும்.',
    openLocalPdf: 'கோப்பைத் திற',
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
    readOnlyBadge: 'படிக்க மட்டும் முன்னோட்டம்',
    basicEditBadge: 'அடிப்படை ஆஃப்லைன் திருத்தம்',
    offlinePdfBadge: 'ஆஃப்லைன் PDF வாசிப்பான்',
    downloadOnlyBadge: 'பதிவிறக்கம் / பகிர்வு மட்டும்',
    pdfTools: 'PDF கருவிகள்',
    activePdfReady: 'கருவிகளுக்குத் தயாரான PDF:',
    badgePdfMode: 'காட்சி · தேடல் · புக்மார்க்',
    badgeDocxMode: 'ஆஃப்லைன் படிக்க மட்டும்',
    badgeXlsxMode: 'பல தாள் · அடிப்படை திருத்தம்',
    badgeCsvMode: 'காட்சி · அடிப்படை திருத்தம்',
    badgeTxtMode: 'ஆஃப்லைன் உரை வாசிப்பான்',
    docxNoticeTitle: 'படிக்க மட்டும் ஆஃப்லைன் முன்னோட்டம்.',
    docxNoticeBody: 'உங்கள் அசல் .docx கோப்பு ஒருபோதும் மாற்றப்படாது. சிக்கலான Word வடிவமைப்பு, விளக்கப்படங்கள், கருத்துகள் மற்றும் தலைப்புகள் மாறுபடலாம்.',
    docxWords: 'சொற்கள்',
    docxConverting: 'உங்கள் சாதனத்தில் DOCX மாற்றப்படுகிறது...',
    docxSearchPlaceholder: 'ஆவணத்தில் உரையைத் தேடு...',
    docxPrevMatch: 'முந்தைய முடிவு',
    docxNextMatch: 'அடுத்த முடிவு',
    docxSaveTxt: '.txt நகலாகச் சேமி',
    docxExportTxt: '.txt ஏற்றுமதி',
    docxEmpty: '(இந்த ஆவணத்தில் படிக்கக்கூடிய உரை இல்லை.)',
    docxLoadError: 'இந்த DOCX கோப்பை ஆஃப்லைனில் படிக்க முடியவில்லை. இது சேதமடைந்திருக்கலாம் அல்லது கடவுச்சொல் பூட்டு இருக்கலாம்.',
    docxConversionNotes: 'மாற்றக் குறிப்புகள்',
    docxMoreMatches: 'முதல் {n} முடிவுகள் காட்டப்படுகின்றன',
    txtNoticeTitle: 'படிக்க மட்டும் ஆஃப்லைன் உரை.',
    txtNoticeBody: 'உங்கள் சாதனத்தில் சேமிக்கப்பட்ட எளிய உரை முன்னோட்டம். அசல் கோப்பு மாற்றப்படாது.',
    txtSearchPlaceholder: 'உரையைத் தேடு...',
    txtWords: 'சொற்கள்',
    txtChars: 'எழுத்துகள்',
    txtSaveCopy: 'நகல் சேமி',
    txtLoadError: 'இந்த உரை கோப்பை ஆஃப்லைனில் படிக்க முடியவில்லை.',
    txtEmpty: '(இந்த உரை கோப்பு காலியாக உள்ளது.)',
    sheetNoticeXlsxTitle: 'அடிப்படை ஆஃப்லைன் திருத்தம்.',
    sheetNoticeXlsxBody: 'உங்கள் அசல் கோப்பு பாதுகாக்கப்பட்டுள்ளது—சேமிப்பது புதிய நகலை உருவாக்கும். .xlsx ஏற்றுமதி சிறப்பு வடிவமைப்பை நீக்கும்.',
    sheetNoticeCsvTitle: 'ஆஃப்லைன் CSV திருத்தம்.',
    sheetNoticeCsvBody: 'உங்கள் அசல் கோப்பு பாதுகாக்கப்பட்டுள்ளது—சேமிப்பது புதிய நகலை உருவாக்கும்.',
    sheetTruncatedCols: 'மொபைல் வேகத்திற்காக முதல் {shown}/{total} நெடுவரிசைகள் காட்டப்படுகின்றன. சேமிக்கும் போது அனைத்து {total} நெடுவரிசைகளும் பாதுகாக்கப்படும்.',
    sheetCsvActiveOnly: 'CSV ஏற்றுமதி செயலில் உள்ள தாளை மட்டும் சேர்க்கும்: {sheet}',
    sheetParsing: 'உங்கள் சாதனத்தில் விரிதாள் படிக்கப்படுகிறது...',
    sheetEmptyError: 'இந்த விரிதாள் காலியாக உள்ளது.',
    sheetTooLargeError: 'இந்த கோப்பு 50 MB ஆஃப்லைன் வரம்பை மீறுகிறது.',
    sheetNoSheetsError: 'இந்த கோப்பில் பணித்தாள்கள் எதுவும் இல்லை.',
    sheetLoadError: 'இந்த விரிதாளை ஆஃப்லைனில் படிக்க முடியவில்லை.',
    sheetSearchPlaceholder: 'செயலில் உள்ள தாளில் தேடு...',
    sheetAddRow: 'வரிசை சேர்',
    sheetDeleteRow: 'வரிசை நீக்கு',
    sheetKeepOneRow: 'தாளில் குறைந்தது ஒரு வரிசையை வைத்திருக்கவும்.',
    sheetSaveCopy: 'நகல் சேமி',
    sheetUnsaved: 'சேமிக்காத திருத்தங்கள்',
    sheetUnsavedMulti: 'சேமிக்காத திருத்தங்கள் ({n} தாள்கள்)',
    sheetRowsCols: '{rows} வரிசைகள் · {cols} நெடுவரிசைகள்',
    unsavedTitle: 'சேமிக்காத மாற்றங்களை நீக்கவா?',
    unsavedMessage: 'விரிதாளில் சேமிக்காத மாற்றங்கள் உள்ளன. இப்போது வெளியேறினால் அவை இழக்கப்படும்.',
    unsavedDiscard: 'நீக்கிவிட்டு வெளியேறு',
    unsavedStay: 'இங்கேயே இரு',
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
    favoritesTitle: 'விருப்பக் கருவிகள்',
    recentTitle: 'சமீபத்தில் பயன்படுத்தியவை',
    recentMenuLabel: 'சமீபத்திய கருவி விருப்பங்கள்',
    viewAllRecent: 'அனைத்தையும் காட்டு',
    showLessRecent: 'சுருக்கு',
    addFavorite: 'விருப்பத்தில் சேர்',
    removeFavorite: 'விருப்பத்திலிருந்து நீக்கு',
    backToHub: 'அனைத்து கருவிகள்',
    offlineCatalogNote: 'ஆஃப்லைன் கருவிகள் தயார் · இணைய இணைப்பில் ஆன்லைன் கருவிகள் தோன்றும்',
    onlineCatalogNote: 'ஆஃப்லைன் கருவிகள் தயார்',
    onlineOnlyTag: 'ஆன்லைன்',
    advancedTitle: 'மேம்பட்ட கருவிகள்',
    advancedDesc: 'சிறப்பு PDF மாற்றங்கள், மறைப்பு, வாட்டர்மார்க் மற்றும் திறப்பு கருவிகள்.',
    essentialsNote: 'முதன்மை',
    categories: {
      'pdf-essentials': 'PDF அடிப்படைகள்',
      'image-tools': 'படக் கருவிகள்',
      'doc-conversion': 'ஆவண மாற்றம்',
      'file-viewer': 'கோப்பு காட்சி',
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
    },
  },
};

const partialLocales: Record<Exclude<LocaleCode, 'en' | 'ta'>, DeepPartial<TranslationStrings>> = {
  hi: {
    tagline: 'ऑफ़लाइन PDF टूलकिट और डॉक्यूमेंट स्कैनर',
    nav: { home: 'होम', scanner: 'स्कैनर', tools: 'PDF टूल्स', viewer: 'फ़ाइल व्यूअर', documents: 'दस्तावेज़', settings: 'सेटिंग्स' },
    viewer: {
      title: 'फ़ाइल व्यूअर',
      emptyTitle: 'देखने के लिए फ़ाइल खोलें',
      emptyDesc: 'अपने डिवाइस से PDF, DOCX, XLSX, CSV या TXT फ़ाइल चुनें या लाइब्रेरी से हाल की फ़ाइल खोलें।',
      openLocalPdf: 'फ़ाइल खोलें',
      readOnlyBadge: 'केवल पढ़ने योग्य पूर्वावलोकन',
      basicEditBadge: 'बुनियादी ऑफ़लाइन संपादन',
      offlinePdfBadge: 'ऑफ़लाइन PDF रीडर',
      downloadOnlyBadge: 'केवल डाउनलोड / साझा करें',
      pdfTools: 'PDF टूल्स',
      activePdfReady: 'टूल्स के लिए सक्रिय PDF तैयार:',
      badgePdfMode: 'देखें · खोजें · बुकमार्क',
      badgeDocxMode: 'ऑफ़लाइन केवल पढ़ने योग्य',
      badgeXlsxMode: 'मल्टी-शीट · बुनियादी संपादन',
      badgeCsvMode: 'देखें · बुनियादी संपादन',
      badgeTxtMode: 'ऑफ़लाइन टेक्स्ट रीडर',
      docxNoticeTitle: 'केवल पढ़ने योग्य ऑफ़लाइन पूर्वावलोकन।',
      docxNoticeBody: 'आपकी मूल .docx फ़ाइल कभी नहीं बदली जाती। जटिल लेआउट, चार्ट और टिप्पणियाँ Microsoft Word से भिन्न हो सकती हैं।',
      docxWords: 'शब्द',
      docxConverting: 'आपके डिवाइस पर DOCX बदला जा रहा है...',
      docxSearchPlaceholder: 'दस्तावेज़ में टेक्स्ट खोजें...',
      docxPrevMatch: 'पिछला परिणाम',
      docxNextMatch: 'अगला परिणाम',
      docxSaveTxt: '.txt कॉपी सहेजें',
      docxExportTxt: '.txt निर्यात करें',
      docxEmpty: '(इस दस्तावेज़ में पठनीय टेक्स्ट नहीं है।)',
      docxLoadError: 'यह DOCX फ़ाइल ऑफ़लाइन नहीं पढ़ी जा सकी। यह क्षतिग्रस्त या पासवर्ड-सुरक्षित हो सकती है।',
      docxConversionNotes: 'रूपांतरण नोट्स',
      docxMoreMatches: 'पहले {n} परिणाम दिखाए जा रहे हैं',
      txtNoticeTitle: 'केवल पढ़ने योग्य ऑफ़लाइन टेक्स्ट।',
      txtNoticeBody: 'आपके डिवाइस पर स्थानीय रूप से सहेजा गया सादा टेक्स्ट पूर्वावलोकन। मूल फ़ाइल नहीं बदली जाती।',
      txtSearchPlaceholder: 'टेक्स्ट खोजें...',
      txtWords: 'शब्द',
      txtChars: 'अक्षर',
      txtSaveCopy: 'कॉपी सहेजें',
      txtLoadError: 'यह टेक्स्ट फ़ाइल ऑफ़लाइन नहीं पढ़ी जा सकी।',
      txtEmpty: '(यह टेक्स्ट फ़ाइल खाली है।)',
      sheetNoticeXlsxTitle: 'बुनियादी ऑफ़लाइन संपादन।',
      sheetNoticeXlsxBody: 'आपकी मूल फ़ाइल सुरक्षित है—सहेजने से नई कॉपी बनती है। .xlsx निर्यात से स्टाइल, चार्ट और मैक्रो हट जाते हैं।',
      sheetNoticeCsvTitle: 'ऑफ़लाइन CSV संपादन।',
      sheetNoticeCsvBody: 'आपकी मूल फ़ाइल सुरक्षित है—सहेजने से नई कॉपी बनती है।',
      sheetTruncatedCols: 'तेज़ प्रदर्शन के लिए पहले {shown}/{total} कॉलम दिखाए गए हैं। सहेजते समय सभी {total} कॉलम सुरक्षित रहते हैं।',
      sheetCsvActiveOnly: 'CSV निर्यात में केवल सक्रिय शीट शामिल होती है: {sheet}',
      sheetParsing: 'आपके डिवाइस पर स्प्रेडशीट पढ़ी जा रही है...',
      sheetEmptyError: 'यह स्प्रेडशीट फ़ाइल खाली है।',
      sheetTooLargeError: 'यह फ़ाइल 50 MB ऑफ़लाइन सीमा से बड़ी है।',
      sheetNoSheetsError: 'इस फ़ाइल में कोई वर्कशीट नहीं मिली।',
      sheetLoadError: 'यह स्प्रेडशीट ऑफ़लाइन नहीं पढ़ी जा सकी। यह क्षतिग्रस्त या एन्क्रिप्टेड हो सकती है।',
      sheetSearchPlaceholder: 'सक्रिय शीट में पंक्तियाँ फ़िल्टर करें...',
      sheetAddRow: 'पंक्ति जोड़ें',
      sheetDeleteRow: 'पंक्ति हटाएँ',
      sheetKeepOneRow: 'शीट में कम से कम एक पंक्ति रखें।',
      sheetSaveCopy: 'कॉपी सहेजें',
      sheetUnsaved: 'असहेजे संपादन',
      sheetUnsavedMulti: 'असहेजे संपादन ({n} शीट)',
      sheetRowsCols: '{rows} पंक्तियाँ · {cols} कॉलम',
      unsavedTitle: 'असहेजे संपादन छोड़ें?',
      unsavedMessage: 'स्प्रेडशीट में असहेजे बदलाव हैं। अभी छोड़ने पर वे हट जाएँगे।',
      unsavedDiscard: 'छोड़ें और बाहर निकलें',
      unsavedStay: 'यहीं रुकें',
    },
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
      subtitle: 'सब कुछ आपके डिवाइस पर चलता है — बिना अपलोड के, तुरंत सत्र रिकवरी और {count} अंतर्निहित टूल्स के साथ।',
      shortcuts: {
        scanDoc: 'स्कैनर', scanDocDesc: 'ऑटो-क्रॉप, शैडो सफ़ाई और फ़िल्टर के साथ दस्तावेज़ व फ़ोटो स्कैन',
        scanBook: 'पुस्तक स्कैन', scanBookDesc: 'दो-पृष्ठ पहचान और मध्य रीढ़ विभाजन',
        openPdfFile: 'PDF खोलें', openPdfFileDesc: 'अपने डिवाइस से सीधे PDF फ़ाइल चुनें और खोलें',
        openPdf: 'फ़ाइल व्यूअर', openPdfDesc: 'PDF, DOCX, XLSX, CSV और TXT ऑफ़लाइन खोलें',
        allTools: 'सभी टूल्स', allToolsDesc: '{count} PDF, छवि और रूपांतरण टूल्स',
        recentDocsDesc: 'फ़ोल्डर, पसंदीदा और डुप्लीकेट जांचें',
      },
      recoveryBannerTitle: 'अधूरा स्कैन सत्र मिला',
      restoreSession: 'सत्र पुनर्स्थापित करें',
      discardSession: 'छोड़ें',
      recentHeading: 'हाल के दस्तावेज़',
      viewAll: 'सभी दस्तावेज़ देखें',
      recentMenuLabel: 'हाल के दस्तावेज़ विकल्प',
      viewAllOption: 'सभी देखें',
    },
    scanner: {
      titleDoc: 'दस्तावेज़ स्कैनर', titleBook: 'पुस्तक स्कैनर', titlePhoto: 'फ़ोटो स्कैनर', moreModesLabel: 'अन्य स्कैनर मोड',
      modeSingle: 'एकल पृष्ठ', modeTwoPage: 'दो-पृष्ठ पुस्तक', modeManual: 'मैनुअल', modeBatch: 'बैच', batchModeLabel: 'बैच मोड',
      startCamera: 'कैमरा खोलें', stopCamera: 'कैमरा बंद करें', capture: 'कैप्चर', autoCapture: 'ऑटो-कैप्चर',
      importImages: 'छवियाँ आयात करें', autoDetectEdges: 'किनारे पहचानें', autoDetectSpine: 'मध्य रेखा पहचानें',
      cameraPermissionBlockedDesc: 'कैमरा अनुमति बंद है। App Settings में जाकर Camera अनुमति दें या डिवाइस से छवियाँ आयात करें।',
      openAppSettings: 'ऐप सेटिंग्स खोलें',
      splitSpread: 'बायाँ व दायाँ अलग करें', applyToAll: 'सभी पृष्ठों पर लागू करें',
      filters: { original: 'मूल', color: 'रंगीन', enhancedColor: 'उन्नत रंग', magicColor: 'मैजिक कलर', shadowRemoval: 'छाया हटाएं', grayscale: 'ग्रेस्केल', bw: 'ब्लैक एंड व्हाइट', document: 'दस्तावेज़' },
      exportTitle: 'स्कैन निर्यात करें', saveToLibrary: 'लाइब्रेरी में सहेजें', downloadNow: 'डाउनलोड करें',
    },
    tools: {
      runTool: 'फ़ाइल प्रोसेस करें',
    },
    toolsHub: {
      recentMenuLabel: 'हाल के टूल विकल्प',
      viewAllRecent: 'सभी देखें',
      showLessRecent: 'कम दिखाएँ',
      advancedTitle: 'उन्नत टूल्स',
      advancedDesc: 'विशेषज्ञ PDF रूपांतरण, रीडैक्शन, वॉटरमार्क और अनलॉक टूल्स।',
      essentialsNote: 'मुख्य',
      categories: {
        'pdf-essentials': 'PDF आवश्यकताएँ',
        'image-tools': 'छवि टूल्स',
        'doc-conversion': 'दस्तावेज़ रूपांतरण',
        'file-viewer': 'फ़ाइल व्यूअर',
      },
    },
    documents: { title: 'दस्तावेज़', newFolder: 'नया फ़ोल्डर', findDuplicates: 'डुप्लीकेट जांचें', sortName: 'नाम', sortDate: 'तारीख', sortSize: 'आकार' },
    settings: { title: 'सेटिंग्स', language: 'भाषा', appearance: 'रूप', storageTitle: 'स्थानीय संग्रहण', clearAllData: 'सभी डेटा साफ़ करें' },
  },
  de: {
    tagline: 'Offline-PDF-Werkzeuge & Dokumentenscanner',
    nav: { home: 'Start', scanner: 'Scanner', tools: 'PDF-Tools', viewer: 'Datei-Viewer', documents: 'Dokumente', settings: 'Einstellungen' },
    viewer: {
      title: 'Datei-Viewer',
      emptyTitle: 'Datei zum Ansehen öffnen',
      emptyDesc: 'Wählen Sie eine PDF-, DOCX-, XLSX-, CSV- oder TXT-Datei oder ein aktuelles Dokument aus Ihrer Bibliothek.',
      openLocalPdf: 'Datei öffnen',
      readOnlyBadge: 'Schreibgeschützte Vorschau',
      basicEditBadge: 'Einfache Offline-Bearbeitung',
      offlinePdfBadge: 'Offline-PDF-Reader',
      downloadOnlyBadge: 'Nur Download / Teilen',
      pdfTools: 'PDF-Tools',
      activePdfReady: 'Aktive PDF bereit für Tools:',
      badgePdfMode: 'Ansehen · Suchen · Lesezeichen',
      badgeDocxMode: 'Offline schreibgeschützt',
      badgeXlsxMode: 'Mehrere Blätter · Bearbeiten',
      badgeCsvMode: 'Ansehen · Bearbeiten',
      badgeTxtMode: 'Offline-Textreader',
      docxNoticeTitle: 'Schreibgeschützte Offline-Vorschau.',
      docxNoticeBody: 'Ihre Original-.docx-Datei wird nie verändert. Komplexe Layouts, Diagramme und Kommentare können von Word abweichen.',
      docxWords: 'Wörter',
      docxConverting: 'DOCX wird lokal konvertiert...',
      docxSearchPlaceholder: 'Text im Dokument suchen...',
      docxPrevMatch: 'Vorheriger Treffer',
      docxNextMatch: 'Nächster Treffer',
      docxSaveTxt: '.txt-Kopie speichern',
      docxExportTxt: '.txt exportieren',
      docxEmpty: '(Dieses Dokument enthält keinen lesbaren Text.)',
      docxLoadError: 'Diese DOCX-Datei konnte offline nicht gelesen werden. Sie ist möglicherweise beschädigt oder verschlüsselt.',
      docxConversionNotes: 'Konvertierungshinweise',
      docxMoreMatches: 'Erste {n} Treffer angezeigt',
      txtNoticeTitle: 'Schreibgeschützter Offline-Text.',
      txtNoticeBody: 'Lokale Klartext-Vorschau. Die Originaldatei bleibt unverändert.',
      txtSearchPlaceholder: 'Text suchen...',
      txtWords: 'Wörter',
      txtChars: 'Zeichen',
      txtSaveCopy: 'Kopie speichern',
      txtLoadError: 'Diese Textdatei konnte offline nicht gelesen werden.',
      txtEmpty: '(Diese Textdatei ist leer.)',
      sheetNoticeXlsxTitle: 'Einfache Offline-Bearbeitung.',
      sheetNoticeXlsxBody: 'Ihre Originaldatei bleibt geschützt—Speichern erzeugt eine Kopie. .xlsx-Export entfernt Stile, Diagramme und Makros.',
      sheetNoticeCsvTitle: 'Offline-CSV-Bearbeitung.',
      sheetNoticeCsvBody: 'Ihre Originaldatei bleibt geschützt—Speichern erzeugt eine neue Kopie.',
      sheetTruncatedCols: 'Erste {shown} von {total} Spalten angezeigt. Alle {total} Spalten bleiben beim Export erhalten.',
      sheetCsvActiveOnly: 'CSV-Export enthält nur das aktive Blatt: {sheet}',
      sheetParsing: 'Tabelle wird lokal eingelesen...',
      sheetEmptyError: 'Diese Tabelle ist leer.',
      sheetTooLargeError: 'Diese Datei überschreitet das 50-MB-Offline-Limit.',
      sheetNoSheetsError: 'Keine Arbeitsblätter in dieser Datei gefunden.',
      sheetLoadError: 'Diese Tabelle konnte offline nicht gelesen werden.',
      sheetSearchPlaceholder: 'Zeilen im aktiven Blatt filtern...',
      sheetAddRow: 'Zeile hinzu',
      sheetDeleteRow: 'Zeile löschen',
      sheetKeepOneRow: 'Mindestens eine Zeile im Blatt behalten.',
      sheetSaveCopy: 'Kopie speichern',
      sheetUnsaved: 'Ungespeicherte Änderungen',
      sheetUnsavedMulti: 'Ungespeicherte Änderungen ({n} Blätter)',
      sheetRowsCols: '{rows} Zeilen · {cols} Spalten',
      unsavedTitle: 'Ungespeicherte Änderungen verwerfen?',
      unsavedMessage: 'Sie haben ungespeicherte Tabellenänderungen. Beim Verlassen gehen diese verloren.',
      unsavedDiscard: 'Verwerfen & verlassen',
      unsavedStay: 'Hier bleiben',
    },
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
      subtitle: 'Alles läuft lokal auf Ihrem Gerät — ohne Uploads, mit Sitzungswiederherstellung und {count} Werkzeugen.',
      shortcuts: {
        scanDoc: 'Scanner', scanDocDesc: 'Dokumente & Fotos mit Auto-Zuschnitt & Schattenkorrektur scannen',
        scanBook: 'Buch scannen', scanBookDesc: 'Doppelseiten-Erkennung & Falztrennung',
        openPdfFile: 'PDF öffnen', openPdfFileDesc: 'PDF-Datei vom Gerät auswählen und direkt öffnen',
        openPdf: 'Datei-Viewer', openPdfDesc: 'PDF, DOCX, XLSX, CSV & TXT offline öffnen',
        allTools: 'Alle Tools', allToolsDesc: '{count} PDF-, Bild- & Konvertierungstools',
        recentDocsDesc: 'Ordner, Favoriten & Duplikatprüfung',
      },
      recoveryBannerTitle: 'Offene Scan-Sitzung gefunden',
      restoreSession: 'Wiederherstellen',
      discardSession: 'Verwerfen',
      recentHeading: 'Letzte Dokumente',
      viewAll: 'Alle anzeigen',
      recentMenuLabel: 'Optionen für letzte Dokumente',
      viewAllOption: 'Alle anzeigen',
    },
    scanner: {
      titleDoc: 'Dokumentenscanner', titleBook: 'Buchscanner', titlePhoto: 'Fotoscanner', moreModesLabel: 'Weitere Scanner-Modi',
      modeSingle: 'Einzelseite', modeTwoPage: 'Doppelseite', modeManual: 'Manuell', modeBatch: 'Stapel', batchModeLabel: 'Stapelmodus',
      startCamera: 'Kamera starten', stopCamera: 'Kamera schließen', capture: 'Aufnehmen', autoCapture: 'Auto-Aufnahme',
      importImages: 'Bilder importieren', autoDetectEdges: 'Kanten erkennen', autoDetectSpine: 'Buchfalz erkennen',
      cameraPermissionBlockedDesc: 'Die Kameraberechtigung wurde deaktiviert. Öffne die App-Einstellungen, um die Kamera zu erlauben, oder importiere Bilder vom Gerät.',
      openAppSettings: 'App-Einstellungen öffnen',
      splitSpread: 'Links & Rechts trennen', applyToAll: 'Auf alle Seiten anwenden',
      filters: { original: 'Original', color: 'Farbe', enhancedColor: 'Verstärkt', magicColor: 'Magic Color', shadowRemoval: 'Schatten entfernen', grayscale: 'Graustufen', bw: 'Schwarz-Weiß', document: 'Dokument' },
      exportTitle: 'Scan exportieren', saveToLibrary: 'In Bibliothek speichern', downloadNow: 'Herunterladen',
    },
    tools: {
      runTool: 'Datei verarbeiten',
    },
    toolsHub: {
      recentMenuLabel: 'Optionen für zuletzt verwendete Tools',
      viewAllRecent: 'Alle anzeigen',
      showLessRecent: 'Weniger anzeigen',
      advancedTitle: 'Erweiterte Tools',
      advancedDesc: 'Spezielle PDF-Konvertierungen, Schwärzung, Wasserzeichen und Entschlüsselung.',
      essentialsNote: 'Basis',
      categories: {
        'pdf-essentials': 'PDF-Grundlagen',
        'image-tools': 'Bild-Tools',
        'doc-conversion': 'Dokumentkonvertierung',
        'file-viewer': 'Datei-Viewer',
      },
    },
    documents: { title: 'Dokumente', newFolder: 'Neuer Ordner', findDuplicates: 'Duplikate prüfen', sortName: 'Name', sortDate: 'Datum', sortSize: 'Größe' },
    settings: { title: 'Einstellungen', language: 'Sprache', appearance: 'Design', storageTitle: 'Lokaler Speicher', clearAllData: 'Alle Daten löschen' },
  },
  es: {
    tagline: 'Herramientas PDF y escáner sin conexión',
    nav: { home: 'Inicio', scanner: 'Escáner', tools: 'Herramientas', viewer: 'Visor de archivos', documents: 'Documentos', settings: 'Ajustes' },
    viewer: {
      title: 'Visor de archivos',
      emptyTitle: 'Abre un archivo para ver',
      emptyDesc: 'Selecciona un archivo PDF, DOCX, XLSX, CSV o TXT o elige un documento reciente de tu biblioteca.',
      openLocalPdf: 'Abrir archivo',
      readOnlyBadge: 'Vista de solo lectura',
      basicEditBadge: 'Edición offline básica',
      offlinePdfBadge: 'Lector PDF offline',
      downloadOnlyBadge: 'Solo descargar / compartir',
      pdfTools: 'Herramientas PDF',
      activePdfReady: 'PDF activo listo para herramientas:',
      badgePdfMode: 'Ver · Buscar · Marcadores',
      badgeDocxMode: 'Solo lectura offline',
      badgeXlsxMode: 'Varias hojas · Edición básica',
      badgeCsvMode: 'Ver · Edición básica',
      badgeTxtMode: 'Lector de texto offline',
      docxNoticeTitle: 'Vista previa de solo lectura offline.',
      docxNoticeBody: 'Tu archivo .docx original nunca se modifica. Los diseños complejos, gráficos y comentarios pueden variar.',
      docxWords: 'palabras',
      docxConverting: 'Convirtiendo DOCX localmente...',
      docxSearchPlaceholder: 'Buscar texto en el documento...',
      docxPrevMatch: 'Coincidencia anterior',
      docxNextMatch: 'Siguiente coincidencia',
      docxSaveTxt: 'Guardar copia .txt',
      docxExportTxt: 'Exportar .txt',
      docxEmpty: '(Este documento no contiene texto legible.)',
      docxLoadError: 'No se pudo leer este archivo DOCX offline. Puede estar dañado o protegido.',
      docxConversionNotes: 'Notas de conversión',
      docxMoreMatches: 'Mostrando primeras {n} coincidencias',
      txtNoticeTitle: 'Texto offline de solo lectura.',
      txtNoticeBody: 'Vista previa de texto sin formato guardada localmente. El original no se modifica.',
      txtSearchPlaceholder: 'Buscar texto...',
      txtWords: 'palabras',
      txtChars: 'caracteres',
      txtSaveCopy: 'Guardar copia',
      txtLoadError: 'No se pudo leer este archivo de texto offline.',
      txtEmpty: '(Este archivo de texto está vacío.)',
      sheetNoticeXlsxTitle: 'Edición básica offline.',
      sheetNoticeXlsxBody: 'Tu archivo original está protegido—guardar crea una copia. Exportar .xlsx elimina estilos, gráficos y macros.',
      sheetNoticeCsvTitle: 'Edición CSV offline.',
      sheetNoticeCsvBody: 'Tu archivo original está protegido—guardar crea una nueva copia.',
      sheetTruncatedCols: 'Mostrando primeras {shown} de {total} columnas. Las {total} columnas se conservan al exportar.',
      sheetCsvActiveOnly: 'La exportación CSV incluye solo la hoja activa: {sheet}',
      sheetParsing: 'Analizando hoja de cálculo localmente...',
      sheetEmptyError: 'Esta hoja de cálculo está vacía.',
      sheetTooLargeError: 'Este archivo supera el límite offline de 50 MB.',
      sheetNoSheetsError: 'No se encontraron hojas en este archivo.',
      sheetLoadError: 'No se pudo leer esta hoja de cálculo offline.',
      sheetSearchPlaceholder: 'Filtrar filas en la hoja activa...',
      sheetAddRow: 'Añadir fila',
      sheetDeleteRow: 'Eliminar fila',
      sheetKeepOneRow: 'Mantén al menos una fila en la hoja.',
      sheetSaveCopy: 'Guardar copia',
      sheetUnsaved: 'Cambios sin guardar',
      sheetUnsavedMulti: 'Cambios sin guardar ({n} hojas)',
      sheetRowsCols: '{rows} filas · {cols} cols',
      unsavedTitle: '¿Descartar cambios sin guardar?',
      unsavedMessage: 'Tienes cambios sin guardar en la hoja. Si sales ahora se perderán.',
      unsavedDiscard: 'Descartar y salir',
      unsavedStay: 'Quedarse aquí',
    },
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
      subtitle: 'Todo se procesa en tu dispositivo sin subidas, con recuperación de sesión y {count} herramientas integradas.',
      shortcuts: {
        scanDoc: 'Escáner', scanDocDesc: 'Escanea documentos y fotos con recorte automático y filtros',
        scanBook: 'Escanear libro', scanBookDesc: 'Detección de doble página y división del lomo',
        openPdfFile: 'Abrir PDF', openPdfFileDesc: 'Elige un archivo PDF de tu dispositivo y ábrelo directo',
        openPdf: 'Visor de archivos', openPdfDesc: 'Abre PDF, DOCX, XLSX, CSV y TXT offline',
        allTools: 'Todas las herramientas', allToolsDesc: '{count} utilidades PDF, de imagen y conversión',
        recentDocsDesc: 'Carpetas, favoritos y duplicados',
      },
      recoveryBannerTitle: 'Sesión de escaneo sin terminar',
      restoreSession: 'Restaurar sesión',
      discardSession: 'Descartar',
      recentHeading: 'Documentos recientes',
      viewAll: 'Ver todos',
      recentMenuLabel: 'Opciones de documentos recientes',
      viewAllOption: 'Ver todo',
    },
    scanner: {
      titleDoc: 'Escáner de documentos', titleBook: 'Escáner de libros', titlePhoto: 'Escáner de fotos', moreModesLabel: 'Más modos de escáner',
      modeSingle: 'Una página', modeTwoPage: 'Doble página', modeManual: 'Manual', modeBatch: 'Lote', batchModeLabel: 'Modo lote',
      startCamera: 'Abrir cámara', stopCamera: 'Cerrar cámara', capture: 'Capturar', autoCapture: 'Auto-captura',
      importImages: 'Importar imágenes', autoDetectEdges: 'Detectar bordes', autoDetectSpine: 'Detectar lomo',
      cameraPermissionBlockedDesc: 'El permiso de cámara está desactivado. Abre los Ajustes de la aplicación para habilitar la cámara o importa imágenes desde tu dispositivo.',
      openAppSettings: 'Abrir ajustes de la app',
      splitSpread: 'Dividir izquierda/derecha', applyToAll: 'Aplicar a todas',
      filters: { original: 'Original', color: 'Color', enhancedColor: 'Realzado', magicColor: 'Color Mágico', shadowRemoval: 'Quitar Sombras', grayscale: 'Escala de grises', bw: 'Blanco y negro', document: 'Documento' },
      exportTitle: 'Exportar escaneo', saveToLibrary: 'Guardar en biblioteca', downloadNow: 'Descargar',
    },
    tools: {
      runTool: 'Procesar archivo',
    },
    toolsHub: {
      recentMenuLabel: 'Opciones de herramientas recientes',
      viewAllRecent: 'Ver todo',
      showLessRecent: 'Mostrar menos',
      advancedTitle: 'Herramientas avanzadas',
      advancedDesc: 'Conversiones avanzadas, censura, marca de agua y desbloqueo PDF.',
      essentialsNote: 'esenciales',
      categories: {
        'pdf-essentials': 'PDF esenciales',
        'image-tools': 'Herramientas de imagen',
        'doc-conversion': 'Conversión de documentos',
        'file-viewer': 'Visor de archivos',
      },
    },
    documents: { title: 'Documentos', newFolder: 'Nueva carpeta', findDuplicates: 'Buscar duplicados', sortName: 'Nombre', sortDate: 'Fecha', sortSize: 'Tamaño' },
    settings: { title: 'Ajustes', language: 'Idioma', appearance: 'Apariencia', storageTitle: 'Almacenamiento local', clearAllData: 'Borrar todos los datos' },
  },
  fr: {
    tagline: 'Boîte à outils PDF et scanner hors ligne',
    nav: { home: 'Accueil', scanner: 'Scanner', tools: 'Outils PDF', viewer: 'Lecteur de fichiers', documents: 'Documents', settings: 'Paramètres' },
    viewer: {
      title: 'Lecteur de fichiers',
      emptyTitle: 'Ouvrir un fichier',
      emptyDesc: 'Sélectionnez un fichier PDF, DOCX, XLSX, CSV ou TXT ou choisissez un document récent.',
      openLocalPdf: 'Ouvrir un fichier',
      readOnlyBadge: 'Aperçu en lecture seule',
      basicEditBadge: 'Édition hors ligne simple',
      offlinePdfBadge: 'Lecteur PDF hors ligne',
      downloadOnlyBadge: 'Télécharger / partager uniquement',
      pdfTools: 'Outils PDF',
      activePdfReady: 'PDF actif prêt pour les outils :',
      badgePdfMode: 'Lire · Chercher · Signets',
      badgeDocxMode: 'Lecture seule hors ligne',
      badgeXlsxMode: 'Multi-feuilles · Édition',
      badgeCsvMode: 'Lire · Édition simple',
      badgeTxtMode: 'Lecteur texte hors ligne',
      docxNoticeTitle: 'Aperçu hors ligne en lecture seule.',
      docxNoticeBody: 'Votre fichier .docx original n’est jamais modifié. La mise en page complexe peut différer de Word.',
      docxWords: 'mots',
      docxConverting: 'Conversion DOCX locale...',
      docxSearchPlaceholder: 'Rechercher dans le document...',
      docxPrevMatch: 'Résultat précédent',
      docxNextMatch: 'Résultat suivant',
      docxSaveTxt: 'Enregistrer copie .txt',
      docxExportTxt: 'Exporter .txt',
      docxEmpty: '(Ce document ne contient aucun texte lisible.)',
      docxLoadError: 'Impossible de lire ce DOCX hors ligne. Il est peut-être corrompu ou protégé.',
      docxConversionNotes: 'Notes de conversion',
      docxMoreMatches: '{n} premiers résultats affichés',
      txtNoticeTitle: 'Texte hors ligne en lecture seule.',
      txtNoticeBody: 'Aperçu texte brut enregistré localement. L’original reste intact.',
      txtSearchPlaceholder: 'Rechercher...',
      txtWords: 'mots',
      txtChars: 'car.',
      txtSaveCopy: 'Enregistrer copie',
      txtLoadError: 'Impossible de lire ce fichier texte hors ligne.',
      txtEmpty: '(Ce fichier texte est vide.)',
      sheetNoticeXlsxTitle: 'Édition hors ligne basique.',
      sheetNoticeXlsxBody: 'L’original est protégé—l’enregistrement crée une copie. L’export .xlsx retire styles, graphiques et macros.',
      sheetNoticeCsvTitle: 'Édition CSV hors ligne.',
      sheetNoticeCsvBody: 'L’original est protégé—l’enregistrement crée une nouvelle copie.',
      sheetTruncatedCols: 'Affichage des {shown} premières colonnes sur {total}. Les {total} colonnes sont conservées à l’export.',
      sheetCsvActiveOnly: 'L’export CSV inclut uniquement la feuille active : {sheet}',
      sheetParsing: 'Analyse du tableur localement...',
      sheetEmptyError: 'Ce fichier tableur est vide.',
      sheetTooLargeError: 'Ce fichier dépasse la limite hors ligne de 50 Mo.',
      sheetNoSheetsError: 'Aucune feuille trouvée dans ce fichier.',
      sheetLoadError: 'Impossible de lire ce tableur hors ligne.',
      sheetSearchPlaceholder: 'Filtrer les lignes...',
      sheetAddRow: 'Ajouter ligne',
      sheetDeleteRow: 'Supprimer ligne',
      sheetKeepOneRow: 'Conservez au moins une ligne.',
      sheetSaveCopy: 'Enregistrer copie',
      sheetUnsaved: 'Modifications non enregistrées',
      sheetUnsavedMulti: 'Non enregistrées ({n} feuilles)',
      sheetRowsCols: '{rows} lignes · {cols} cols',
      unsavedTitle: 'Abandonner les modifications ?',
      unsavedMessage: 'Vous avez des modifications non enregistrées. Quitter les supprimera.',
      unsavedDiscard: 'Abandonner',
      unsavedStay: 'Rester ici',
    },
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
      subtitle: 'Traitement 100 % local sans envoi, récupération de session instantanée et {count} outils intégrés.',
      shortcuts: {
        scanDoc: 'Scanner', scanDocDesc: 'Numérisez documents & photos avec recadrage auto et filtres',
        scanBook: 'Scanner un livre', scanBookDesc: 'Double page et séparation de la reliure',
        openPdfFile: 'Ouvrir un PDF', openPdfFileDesc: 'Choisissez un fichier PDF sur votre appareil pour l’ouvrir',
        openPdf: 'Lecteur de fichiers', openPdfDesc: 'Ouvrir PDF, DOCX, XLSX, CSV & TXT hors ligne',
        allTools: 'Tous les outils', allToolsDesc: '{count} outils PDF, image et conversion',
        recentDocsDesc: 'Dossiers, favoris et doublons',
      },
      recoveryBannerTitle: 'Session de scan interrompue',
      restoreSession: 'Restaurer la session',
      discardSession: 'Supprimer',
      recentHeading: 'Documents récents',
      viewAll: 'Voir tout',
      recentMenuLabel: 'Options des documents récents',
      viewAllOption: 'Tout voir',
    },
    scanner: {
      titleDoc: 'Scanner de documents', titleBook: 'Scanner de livres', titlePhoto: 'Scanner photo', moreModesLabel: 'Autres modes de scanner',
      modeSingle: 'Page simple', modeTwoPage: 'Double page', modeManual: 'Manuel', modeBatch: 'Lot', batchModeLabel: 'Mode lot',
      startCamera: 'Ouvrir la caméra', stopCamera: 'Fermer', capture: 'Capturer', autoCapture: 'Auto-capture',
      importImages: 'Importer des images', autoDetectEdges: 'Détecter les bords', autoDetectSpine: 'Détecter la reliure',
      cameraPermissionBlockedDesc: 'L’autorisation de l’appareil photo est désactivée. Ouvrez les paramètres de l’application pour autoriser la caméra ou importez des images.',
      openAppSettings: 'Ouvrir les paramètres',
      splitSpread: 'Séparer gauche / droite', applyToAll: 'Appliquer à tout',
      filters: { original: 'Original', color: 'Couleur', enhancedColor: 'Amélioré', magicColor: 'Couleur Magique', shadowRemoval: 'Sans Ombres', grayscale: 'Niveaux de gris', bw: 'Noir et blanc', document: 'Document' },
      exportTitle: 'Exporter le scan', saveToLibrary: 'Enregistrer', downloadNow: 'Télécharger',
    },
    tools: {
      runTool: 'Traiter le fichier',
    },
    toolsHub: {
      recentMenuLabel: 'Options des outils récents',
      viewAllRecent: 'Tout voir',
      showLessRecent: 'Afficher moins',
      advancedTitle: 'Outils avancés',
      advancedDesc: 'Conversions spécialisées, biffure, filigrane et déverrouillage PDF.',
      essentialsNote: 'essentiels',
      categories: {
        'pdf-essentials': 'Essentiels PDF',
        'image-tools': 'Outils image',
        'doc-conversion': 'Conversion de documents',
        'file-viewer': 'Lecteur de fichiers',
      },
    },
    documents: { title: 'Documents', newFolder: 'Nouveau dossier', findDuplicates: 'Doublons', sortName: 'Nom', sortDate: 'Date', sortSize: 'Taille' },
    settings: { title: 'Paramètres', language: 'Langue', appearance: 'Apparence', storageTitle: 'Stockage local', clearAllData: 'Effacer toutes les données' },
  },
  id: {
    tagline: 'Toolkit PDF & pemindai dokumen offline',
    nav: { home: 'Beranda', scanner: 'Pemindai', tools: 'Alat PDF', viewer: 'Penampil File', documents: 'Dokumen', settings: 'Pengaturan' },
    viewer: {
      title: 'Penampil File',
      emptyTitle: 'Buka file untuk dilihat',
      emptyDesc: 'Pilih file PDF, DOCX, XLSX, CSV, atau TXT dari perangkat Anda atau pilih dokumen terbaru.',
      openLocalPdf: 'Buka File',
      readOnlyBadge: 'Pratinjau baca-saja',
      basicEditBadge: 'Edit offline dasar',
      offlinePdfBadge: 'Pembaca PDF offline',
      downloadOnlyBadge: 'Hanya unduh / bagikan',
      pdfTools: 'Alat PDF',
      activePdfReady: 'PDF aktif siap untuk alat:',
      badgePdfMode: 'Lihat · Cari · Markah',
      badgeDocxMode: 'Baca-saja offline',
      badgeXlsxMode: 'Multi-sheet · Edit dasar',
      badgeCsvMode: 'Lihat · Edit dasar',
      badgeTxtMode: 'Pembaca teks offline',
      docxNoticeTitle: 'Pratinjau offline baca-saja.',
      docxNoticeBody: 'File .docx asli Anda tidak pernah diubah. Tata letak rumit dapat berbeda dari Word.',
      docxWords: 'kata',
      docxConverting: 'Mengonversi DOCX secara lokal...',
      docxSearchPlaceholder: 'Cari teks dalam dokumen...',
      docxPrevMatch: 'Hasil sebelumnya',
      docxNextMatch: 'Hasil berikutnya',
      docxSaveTxt: 'Simpan salinan .txt',
      docxExportTxt: 'Ekspor .txt',
      docxEmpty: '(Dokumen ini tidak memiliki teks yang dapat dibaca.)',
      docxLoadError: 'File DOCX ini tidak dapat dibaca offline. Mungkin rusak atau terkunci.',
      docxConversionNotes: 'Catatan konversi',
      docxMoreMatches: 'Menampilkan {n} hasil pertama',
      txtNoticeTitle: 'Teks offline baca-saja.',
      txtNoticeBody: 'Pratinjau teks biasa lokal. File asli tidak pernah diubah.',
      txtSearchPlaceholder: 'Cari teks...',
      txtWords: 'kata',
      txtChars: 'kar',
      txtSaveCopy: 'Simpan Salinan',
      txtLoadError: 'File teks ini tidak dapat dibaca offline.',
      txtEmpty: '(File teks ini kosong.)',
      sheetNoticeXlsxTitle: 'Edit offline dasar.',
      sheetNoticeXlsxBody: 'File asli dilindungi—menyimpan membuat salinan. Ekspor .xlsx menghapus gaya, grafik, dan makro.',
      sheetNoticeCsvTitle: 'Edit CSV offline.',
      sheetNoticeCsvBody: 'File asli dilindungi—menyimpan membuat salinan baru.',
      sheetTruncatedCols: 'Menampilkan {shown} dari {total} kolom. Semua {total} kolom tetap tersimpan saat diekspor.',
      sheetCsvActiveOnly: 'Ekspor CSV hanya menyertakan sheet aktif: {sheet}',
      sheetParsing: 'Membaca spreadsheet secara lokal...',
      sheetEmptyError: 'File spreadsheet ini kosong.',
      sheetTooLargeError: 'File ini melebihi batas offline 50 MB.',
      sheetNoSheetsError: 'Tidak ada lembar kerja di file ini.',
      sheetLoadError: 'Spreadsheet ini tidak dapat dibaca offline.',
      sheetSearchPlaceholder: 'Filter baris di sheet aktif...',
      sheetAddRow: 'Tambah Baris',
      sheetDeleteRow: 'Hapus Baris',
      sheetKeepOneRow: 'Sisakan minimal satu baris di sheet.',
      sheetSaveCopy: 'Simpan Salinan',
      sheetUnsaved: 'Perubahan belum disimpan',
      sheetUnsavedMulti: 'Belum disimpan ({n} sheet)',
      sheetRowsCols: '{rows} baris · {cols} kolom',
      unsavedTitle: 'Buang perubahan belum disimpan?',
      unsavedMessage: 'Anda memiliki perubahan spreadsheet yang belum disimpan. Keluar akan membuangnya.',
      unsavedDiscard: 'Buang & Keluar',
      unsavedStay: 'Tetap di Sini',
    },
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
      subtitle: 'Semua berjalan di perangkat Anda tanpa unggahan, pemulihan sesi otomatis, dan {count} alat bawaan.',
      shortcuts: {
        scanDoc: 'Pemindai', scanDocDesc: 'Pindai dokumen & foto dengan potong otomatis dan filter',
        scanBook: 'Pindai Buku', scanBookDesc: 'Deteksi dua halaman & pisah tengah',
        openPdfFile: 'Buka PDF', openPdfFileDesc: 'Pilih file PDF dari perangkat Anda dan buka langsung',
        openPdf: 'Penampil File', openPdfDesc: 'Buka PDF, DOCX, XLSX, CSV & TXT offline',
        allTools: 'Semua Alat', allToolsDesc: '{count} alat PDF, gambar, dan konversi',
        recentDocsDesc: 'Folder, favorit & deteksi duplikat',
      },
      recoveryBannerTitle: 'Sesi pindai belum selesai ditemukan',
      restoreSession: 'Pulihkan Sesi',
      discardSession: 'Buang',
      recentHeading: 'Dokumen Terbaru',
      viewAll: 'Lihat semua',
      recentMenuLabel: 'Opsi dokumen terbaru',
      viewAllOption: 'Lihat Semua',
    },
    scanner: {
      titleDoc: 'Pemindai Dokumen', titleBook: 'Pemindai Buku', titlePhoto: 'Pemindai Foto', moreModesLabel: 'Mode pemindai lainnya',
      modeSingle: 'Satu Halaman', modeTwoPage: 'Dua Halaman', modeManual: 'Manual', modeBatch: 'Batch', batchModeLabel: 'Mode batch',
      startCamera: 'Buka Kamera', stopCamera: 'Tutup Kamera', capture: 'Ambil', autoCapture: 'Ambil Otomatis',
      importImages: 'Impor Gambar', autoDetectEdges: 'Deteksi Tepi', autoDetectSpine: 'Deteksi Tengah',
      cameraPermissionBlockedDesc: 'Izin kamera dinonaktifkan. Buka Pengaturan Aplikasi untuk mengaktifkan kamera, atau impor gambar dari perangkat Anda.',
      openAppSettings: 'Buka Pengaturan Aplikasi',
      splitSpread: 'Pisah Kiri & Kanan', applyToAll: 'Terapkan ke Semua',
      filters: { original: 'Asli', color: 'Warna', enhancedColor: 'Ditingkatkan', magicColor: 'Warna Ajaib', shadowRemoval: 'Hapus Bayangan', grayscale: 'Abu-abu', bw: 'Hitam Putih', document: 'Dokumen' },
      exportTitle: 'Ekspor Pindaian', saveToLibrary: 'Simpan ke Pustaka', downloadNow: 'Unduh',
    },
    tools: { runTool: 'Proses File' },
    toolsHub: {
      recentMenuLabel: 'Opsi alat terbaru',
      viewAllRecent: 'Lihat Semua',
      showLessRecent: 'Tampilkan lebih sedikit',
      advancedTitle: 'Alat Lanjutan',
      advancedDesc: 'Konversi lanjutan, redaksi, watermark, dan pembuka kunci PDF.',
      essentialsNote: 'utama',
      categories: {
        'pdf-essentials': 'Dasar PDF',
        'image-tools': 'Alat Gambar',
        'doc-conversion': 'Konversi Dokumen',
        'file-viewer': 'Penampil File',
      },
    },
    documents: { title: 'Dokumen', newFolder: 'Folder Baru', findDuplicates: 'Cek Duplikat', sortName: 'Nama', sortDate: 'Tanggal', sortSize: 'Ukuran' },
    settings: { title: 'Pengaturan', language: 'Bahasa', appearance: 'Tampilan', storageTitle: 'Penyimpanan Lokal', clearAllData: 'Hapus Semua Data' },
  },
  it: {
    tagline: 'Suite PDF e scanner offline',
    nav: { home: 'Home', scanner: 'Scanner', tools: 'Strumenti PDF', viewer: 'Lettore file', documents: 'Documenti', settings: 'Impostazioni' },
    viewer: {
      title: 'Lettore file',
      emptyTitle: 'Apri un file',
      emptyDesc: 'Seleziona un file PDF, DOCX, XLSX, CSV o TXT dal dispositivo o scegli un documento recente.',
      openLocalPdf: 'Apri file',
      readOnlyBadge: 'Anteprima di sola lettura',
      basicEditBadge: 'Modifica offline base',
      offlinePdfBadge: 'Lettore PDF offline',
      downloadOnlyBadge: 'Solo download / condivisione',
      pdfTools: 'Strumenti PDF',
      activePdfReady: 'PDF attivo pronto per gli strumenti:',
      badgePdfMode: 'Leggi · Cerca · Segnalibri',
      badgeDocxMode: 'Sola lettura offline',
      badgeXlsxMode: 'Multi-foglio · Modifica base',
      badgeCsvMode: 'Leggi · Modifica base',
      badgeTxtMode: 'Lettore testo offline',
      docxNoticeTitle: 'Anteprima offline di sola lettura.',
      docxNoticeBody: 'Il file .docx originale non viene mai modificato. Layout complessi e grafici possono differire da Word.',
      docxWords: 'parole',
      docxConverting: 'Conversione DOCX in locale...',
      docxSearchPlaceholder: 'Trova testo nel documento...',
      docxPrevMatch: 'Risultato precedente',
      docxNextMatch: 'Risultato successivo',
      docxSaveTxt: 'Salva copia .txt',
      docxExportTxt: 'Esporta .txt',
      docxEmpty: '(Questo documento non contiene testo leggibile.)',
      docxLoadError: 'Impossibile leggere questo file DOCX offline. Potrebbe essere danneggiato o protetto.',
      docxConversionNotes: 'Note di conversione',
      docxMoreMatches: 'Primi {n} risultati visualizzati',
      txtNoticeTitle: 'Testo offline di sola lettura.',
      txtNoticeBody: 'Anteprima testo semplice salvata localmente. L’originale resta intatto.',
      txtSearchPlaceholder: 'Trova testo...',
      txtWords: 'parole',
      txtChars: 'car.',
      txtSaveCopy: 'Salva copia',
      txtLoadError: 'Impossibile leggere questo file di testo offline.',
      txtEmpty: '(Questo file di testo è vuoto.)',
      sheetNoticeXlsxTitle: 'Modifica offline base.',
      sheetNoticeXlsxBody: 'L’originale è protetto—il salvataggio crea una copia. L’esportazione .xlsx rimuove stili, grafici e macro.',
      sheetNoticeCsvTitle: 'Modifica CSV offline.',
      sheetNoticeCsvBody: 'L’originale è protetto—il salvataggio crea una nuova copia.',
      sheetTruncatedCols: 'Prime {shown} di {total} colonne visualizzate. Tutte le {total} colonne sono preservate all’esportazione.',
      sheetCsvActiveOnly: 'L’esportazione CSV include solo il foglio attivo: {sheet}',
      sheetParsing: 'Analisi foglio di calcolo in locale...',
      sheetEmptyError: 'Questo foglio di calcolo è vuoto.',
      sheetTooLargeError: 'Il file supera il limite offline di 50 MB.',
      sheetNoSheetsError: 'Nessun foglio trovato nel file.',
      sheetLoadError: 'Impossibile leggere questo foglio offline.',
      sheetSearchPlaceholder: 'Filtra righe nel foglio attivo...',
      sheetAddRow: 'Aggiungi riga',
      sheetDeleteRow: 'Elimina riga',
      sheetKeepOneRow: 'Mantieni almeno una riga.',
      sheetSaveCopy: 'Salva copia',
      sheetUnsaved: 'Modifiche non salvate',
      sheetUnsavedMulti: 'Non salvate ({n} fogli)',
      sheetRowsCols: '{rows} righe · {cols} col',
      unsavedTitle: 'Scartare le modifiche?',
      unsavedMessage: 'Hai modifiche non salvate nel foglio. Uscendo ora andranno perse.',
      unsavedDiscard: 'Scarta ed esci',
      unsavedStay: 'Resta qui',
    },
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
      subtitle: 'Tutto viene elaborato localmente senza caricamenti, con recupero sessione e {count} strumenti integrati.',
      shortcuts: {
        scanDoc: 'Scanner', scanDocDesc: 'Scansiona documenti e foto con ritaglio automatico e filtri',
        scanBook: 'Scansiona libro', scanBookDesc: 'Doppia pagina e divisione della rilegatura',
        openPdfFile: 'Apri PDF', openPdfFileDesc: 'Scegli un file PDF dal dispositivo e aprilo subito',
        openPdf: 'Lettore file', openPdfDesc: 'Apri PDF, DOCX, XLSX, CSV e TXT offline',
        allTools: 'Tutti gli strumenti', allToolsDesc: '{count} strumenti PDF, immagini e conversione',
        recentDocsDesc: 'Cartelle, preferiti e duplicati',
      },
      recoveryBannerTitle: 'Sessione di scansione salvata',
      restoreSession: 'Ripristina sessione',
      discardSession: 'Elimina',
      recentHeading: 'Documenti recenti',
      viewAll: 'Vedi tutti',
      recentMenuLabel: 'Opzioni documenti recenti',
      viewAllOption: 'Vedi tutto',
    },
    scanner: {
      titleDoc: 'Scanner documenti', titleBook: 'Scanner libri', titlePhoto: 'Scanner foto', moreModesLabel: 'Altre modalità scanner',
      modeSingle: 'Pagina singola', modeTwoPage: 'Doppia pagina', modeManual: 'Manuale', modeBatch: 'Batch', batchModeLabel: 'Modalità batch',
      startCamera: 'Apri fotocamera', stopCamera: 'Chiudi', capture: 'Scatta', autoCapture: 'Auto-scatto',
      importImages: 'Importa immagini', autoDetectEdges: 'Rileva bordi', autoDetectSpine: 'Rileva piega',
      cameraPermissionBlockedDesc: 'L’autorizzazione alla fotocamera è disattivata. Apri le Impostazioni dell’app per consentire la fotocamera o importa immagini dal dispositivo.',
      openAppSettings: 'Apri impostazioni app',
      splitSpread: 'Dividi sinistra/destra', applyToAll: 'Applica a tutte',
      filters: { original: 'Originale', color: 'Colore', enhancedColor: 'Ottimizzato', magicColor: 'Colore Magico', shadowRemoval: 'Rimuovi Ombre', grayscale: 'Scala di grigi', bw: 'Bianco e nero', document: 'Documento' },
      exportTitle: 'Esporta scansione', saveToLibrary: 'Salva nella libreria', downloadNow: 'Scarica',
    },
    tools: { runTool: 'Elabora file' },
    toolsHub: {
      recentMenuLabel: 'Opzioni strumenti recenti',
      viewAllRecent: 'Vedi tutto',
      showLessRecent: 'Mostra meno',
      advancedTitle: 'Strumenti avanzati',
      advancedDesc: 'Conversioni avanzate, oscuramento, filigrana e sblocco PDF.',
      essentialsNote: 'essenziali',
      categories: {
        'pdf-essentials': 'PDF essenziali',
        'image-tools': 'Strumenti immagini',
        'doc-conversion': 'Conversione documenti',
        'file-viewer': 'Lettore file',
      },
    },
    documents: { title: 'Documenti', newFolder: 'Nuova cartella', findDuplicates: 'Trova duplicati', sortName: 'Nome', sortDate: 'Data', sortSize: 'Dimensione' },
    settings: { title: 'Impostazioni', language: 'Lingua', appearance: 'Aspetto', storageTitle: 'Memoria locale', clearAllData: 'Cancella tutti i dati' },
  },
  ja: {
    tagline: 'オフライン PDF ツール & スキャナー',
    nav: { home: 'ホーム', scanner: 'スキャナー', tools: 'PDFツール', viewer: 'ファイルビューア', documents: 'ドキュメント', settings: '設定' },
    viewer: {
      title: 'ファイルビューア',
      emptyTitle: 'ファイルを開いて表示',
      emptyDesc: '端末から PDF、DOCX、XLSX、CSV、TXT を選択するか、最近のファイルを開きます。',
      openLocalPdf: 'ファイルを開く',
      readOnlyBadge: '読み取り専用プレビュー',
      basicEditBadge: '基本オフライン編集',
      offlinePdfBadge: 'オフラインPDFリーダー',
      downloadOnlyBadge: '保存 / 共有のみ',
      pdfTools: 'PDFツール',
      activePdfReady: 'ツールで使用できるPDF:',
      badgePdfMode: '閲覧 · 検索 · しおり',
      badgeDocxMode: 'オフライン読み取り専用',
      badgeXlsxMode: '複数シート · 基本編集',
      badgeCsvMode: '閲覧 · 基本編集',
      badgeTxtMode: 'オフラインテキスト表示',
      docxNoticeTitle: '読み取り専用オフラインプレビュー。',
      docxNoticeBody: '元の .docx ファイルは変更されません。複雑なレイアウトやグラフは Word と異なる場合があります。',
      docxWords: '語',
      docxConverting: '端末内で DOCX を変換しています...',
      docxSearchPlaceholder: '文書内のテキストを検索...',
      docxPrevMatch: '前の一致',
      docxNextMatch: '次の一致',
      docxSaveTxt: '.txt コピーを保存',
      docxExportTxt: '.txt 書き出し',
      docxEmpty: '(読み取れるテキストがありません。)',
      docxLoadError: 'この DOCX をオフラインで開けませんでした。破損または保護されている可能性があります。',
      docxConversionNotes: '変換ノート',
      docxMoreMatches: '最初の {n} 件を表示中',
      txtNoticeTitle: '読み取り専用オフラインテキスト。',
      txtNoticeBody: '端末内に保存されたテキストプレビューです。元のファイルは変更されません。',
      txtSearchPlaceholder: 'テキストを検索...',
      txtWords: '語',
      txtChars: '文字',
      txtSaveCopy: 'コピーを保存',
      txtLoadError: 'このテキストファイルをオフラインで開けませんでした。',
      txtEmpty: '(このテキストファイルは空です。)',
      sheetNoticeXlsxTitle: '基本的なオフライン編集。',
      sheetNoticeXlsxBody: '元ファイルは保護され、保存時は新しいコピーを作成します。.xlsx 書き出しでは書式・グラフ・マクロが除かれます。',
      sheetNoticeCsvTitle: 'オフライン CSV 編集。',
      sheetNoticeCsvBody: '元ファイルは保護され、保存時は新しいコピーを作成します。',
      sheetTruncatedCols: '高速表示のため先頭 {shown}/{total} 列を表示しています。書き出し時は全 {total} 列が保持されます。',
      sheetCsvActiveOnly: 'CSV 書き出しは現在のシートのみ含みます: {sheet}',
      sheetParsing: '端末内でスプレッドシートを解析中...',
      sheetEmptyError: 'このスプレッドシートは空です。',
      sheetTooLargeError: '50 MB のオフライン上限を超えています。',
      sheetNoSheetsError: 'シートが見つかりませんでした。',
      sheetLoadError: 'このスプレッドシートをオフラインで開けませんでした。',
      sheetSearchPlaceholder: '現在のシートの行を絞り込む...',
      sheetAddRow: '行を追加',
      sheetDeleteRow: '行を削除',
      sheetKeepOneRow: '少なくとも1行残してください。',
      sheetSaveCopy: 'コピーを保存',
      sheetUnsaved: '未保存の編集',
      sheetUnsavedMulti: '未保存の編集 ({n} シート)',
      sheetRowsCols: '{rows} 行 · {cols} 列',
      unsavedTitle: '未保存の編集を破棄しますか？',
      unsavedMessage: '保存されていない変更があります。このまま離れると変更が失われます。',
      unsavedDiscard: '破棄して移動',
      unsavedStay: 'ここにとどまる',
    },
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
      subtitle: 'すべての処理は端末内で完結。セッション自動復元と {count} のツールを搭載。',
      shortcuts: {
        scanDoc: 'スキャナー', scanDocDesc: '自動切り抜き・影除去・フィルターで書類や写真をスキャン',
        scanBook: '本をスキャン', scanBookDesc: '見開き検出と左右ページ分割',
        openPdfFile: 'PDFを開く', openPdfFileDesc: '端末からPDFファイルを選択してすぐ開く',
        openPdf: 'ファイルビューア', openPdfDesc: 'PDF・DOCX・XLSX・CSV・TXT をオフラインで開く',
        allTools: 'すべてのツール', allToolsDesc: '{count} のPDF・画像・変換ツール',
        recentDocsDesc: 'フォルダ整理・お気に入り・重複検出',
      },
      recoveryBannerTitle: '未完了のスキャンセッションがあります',
      restoreSession: 'セッションを復元',
      discardSession: '破棄',
      recentHeading: '最近のドキュメント',
      viewAll: 'すべて表示',
      recentMenuLabel: '最近のドキュメントのオプション',
      viewAllOption: 'すべて表示',
    },
    scanner: {
      titleDoc: 'ドキュメントスキャナー', titleBook: 'ブックスキャナー', titlePhoto: 'フォトスキャナー', moreModesLabel: 'その他のスキャンモード',
      modeSingle: '単ページ', modeTwoPage: '見開き', modeManual: '手動', modeBatch: '連続', batchModeLabel: 'バッチモード',
      startCamera: 'カメラを開く', stopCamera: 'カメラを閉じる', capture: '撮影', autoCapture: '自動撮影',
      importImages: '画像を取り込む', autoDetectEdges: '輪郭を自動検出', autoDetectSpine: '中央を検出',
      cameraPermissionBlockedDesc: 'カメラの権限がオフになっています。アプリ設定を開いてカメラを許可するか、端末から画像を取り込んでください。',
      openAppSettings: 'アプリ設定を開く',
      splitSpread: '左右に分割', applyToAll: '全ページに適用',
      filters: { original: 'オリジナル', color: 'カラー', enhancedColor: '鮮明カラー', magicColor: 'マジックカラー', shadowRemoval: '影を除去', grayscale: 'グレースケール', bw: '白黒', document: '文書モード' },
      exportTitle: 'スキャンを書き出し', saveToLibrary: 'ライブラリに保存', downloadNow: 'ダウンロード',
    },
    tools: { runTool: '実行する' },
    toolsHub: {
      recentMenuLabel: '最近使ったツールのオプション',
      viewAllRecent: 'すべて表示',
      showLessRecent: '一部のみ表示',
      advancedTitle: '高度なツール',
      advancedDesc: '専門的なPDF変換・墨消し・透かし・ロック解除ツール。',
      essentialsNote: '基本',
      categories: {
        'pdf-essentials': 'PDF 基本ツール',
        'image-tools': '画像ツール',
        'doc-conversion': 'ドキュメント変換',
        'file-viewer': 'ファイルビューア',
      },
    },
    documents: { title: 'ドキュメント', newFolder: '新規フォルダ', findDuplicates: '重複チェック', sortName: '名前', sortDate: '日付', sortSize: 'サイズ' },
    settings: { title: '設定', language: '言語', appearance: '外観', storageTitle: 'ローカルストレージ', clearAllData: '全データを削除' },
  },
  'pt-BR': {
    tagline: 'Ferramentas PDF e scanner offline',
    nav: { home: 'Início', scanner: 'Scanner', tools: 'Ferramentas', viewer: 'Leitor de arquivos', documents: 'Documentos', settings: 'Configurações' },
    viewer: {
      title: 'Leitor de arquivos',
      emptyTitle: 'Abrir um arquivo',
      emptyDesc: 'Selecione um arquivo PDF, DOCX, XLSX, CSV ou TXT ou escolha um documento recente.',
      openLocalPdf: 'Abrir arquivo',
      readOnlyBadge: 'Visualização somente leitura',
      basicEditBadge: 'Edição offline básica',
      offlinePdfBadge: 'Leitor de PDF offline',
      downloadOnlyBadge: 'Apenas baixar / compartilhar',
      pdfTools: 'Ferramentas PDF',
      activePdfReady: 'PDF ativo pronto para ferramentas:',
      badgePdfMode: 'Ver · Buscar · Marcadores',
      badgeDocxMode: 'Somente leitura offline',
      badgeXlsxMode: 'Várias planilhas · Edição',
      badgeCsvMode: 'Ver · Edição básica',
      badgeTxtMode: 'Leitor de texto offline',
      docxNoticeTitle: 'Visualização offline somente leitura.',
      docxNoticeBody: 'Seu arquivo .docx original nunca é alterado. Layouts complexos e gráficos podem diferir do Word.',
      docxWords: 'palavras',
      docxConverting: 'Convertendo DOCX localmente...',
      docxSearchPlaceholder: 'Buscar texto no documento...',
      docxPrevMatch: 'Resultado anterior',
      docxNextMatch: 'Próximo resultado',
      docxSaveTxt: 'Salvar cópia .txt',
      docxExportTxt: 'Exportar .txt',
      docxEmpty: '(Este documento não contém texto legível.)',
      docxLoadError: 'Não foi possível ler este DOCX offline. Ele pode estar corrompido ou protegido.',
      docxConversionNotes: 'Notas de conversão',
      docxMoreMatches: 'Exibindo primeiros {n} resultados',
      txtNoticeTitle: 'Texto offline somente leitura.',
      txtNoticeBody: 'Visualização de texto simples local. O original nunca é alterado.',
      txtSearchPlaceholder: 'Buscar texto...',
      txtWords: 'palavras',
      txtChars: 'caracteres',
      txtSaveCopy: 'Salvar cópia',
      txtLoadError: 'Não foi possível ler este arquivo de texto offline.',
      txtEmpty: '(Este arquivo de texto está vazio.)',
      sheetNoticeXlsxTitle: 'Edição offline básica.',
      sheetNoticeXlsxBody: 'Seu original está protegido—salvar cria uma cópia. Exportar .xlsx remove estilos, gráficos e macros.',
      sheetNoticeCsvTitle: 'Edição CSV offline.',
      sheetNoticeCsvBody: 'Seu original está protegido—salvar cria uma nova cópia.',
      sheetTruncatedCols: 'Mostrando primeiras {shown} de {total} colunas. Todas as {total} colunas são preservadas ao exportar.',
      sheetCsvActiveOnly: 'A exportação CSV inclui apenas a planilha ativa: {sheet}',
      sheetParsing: 'Lendo planilha localmente...',
      sheetEmptyError: 'Esta planilha está vazia.',
      sheetTooLargeError: 'Este arquivo excede o limite offline de 50 MB.',
      sheetNoSheetsError: 'Nenhuma planilha encontrada neste arquivo.',
      sheetLoadError: 'Não foi possível ler esta planilha offline.',
      sheetSearchPlaceholder: 'Filtrar linhas na planilha ativa...',
      sheetAddRow: 'Adicionar linha',
      sheetDeleteRow: 'Excluir linha',
      sheetKeepOneRow: 'Mantenha pelo menos uma linha.',
      sheetSaveCopy: 'Salvar cópia',
      sheetUnsaved: 'Edições não salvas',
      sheetUnsavedMulti: 'Não salvas ({n} planilhas)',
      sheetRowsCols: '{rows} linhas · {cols} cols',
      unsavedTitle: 'Descartar edições não salvas?',
      unsavedMessage: 'Há alterações não salvas na planilha. Sair agora irá descartá-las.',
      unsavedDiscard: 'Descartar e sair',
      unsavedStay: 'Ficar aqui',
    },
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
      subtitle: 'Tudo roda no seu dispositivo sem uploads, com recuperação de sessão e {count} ferramentas integradas.',
      shortcuts: {
        scanDoc: 'Scanner', scanDocDesc: 'Digitalize documentos e fotos com recorte automático e filtros',
        scanBook: 'Digitalizar Livro', scanBookDesc: 'Página dupla e divisão da lombada',
        openPdfFile: 'Abrir PDF', openPdfFileDesc: 'Escolha um arquivo PDF no dispositivo e abra direto',
        openPdf: 'Leitor de arquivos', openPdfDesc: 'Abrir PDF, DOCX, XLSX, CSV e TXT offline',
        allTools: 'Todas as Ferramentas', allToolsDesc: '{count} utilitários de PDF, imagem e conversão',
        recentDocsDesc: 'Pastas, favoritos e duplicados',
      },
      recoveryBannerTitle: 'Sessão de digitalização encontrada',
      restoreSession: 'Restaurar Sessão',
      discardSession: 'Descartar',
      recentHeading: 'Documentos Recentes',
      viewAll: 'Ver todos',
      recentMenuLabel: 'Opções de documentos recentes',
      viewAllOption: 'Ver tudo',
    },
    scanner: {
      titleDoc: 'Scanner de Documentos', titleBook: 'Scanner de Livros', titlePhoto: 'Scanner de Fotos', moreModesLabel: 'Mais modos de scanner',
      modeSingle: 'Página Única', modeTwoPage: 'Página Dupla', modeManual: 'Manual', modeBatch: 'Lote', batchModeLabel: 'Modo lote',
      startCamera: 'Abrir Câmera', stopCamera: 'Fechar Câmera', capture: 'Capturar', autoCapture: 'Auto-captura',
      importImages: 'Importar Imagens', autoDetectEdges: 'Detectar Bordas', autoDetectSpine: 'Detectar Lombada',
      cameraPermissionBlockedDesc: 'A permissão da câmera está desativada. Abra as Configurações do App para permitir a câmera ou importe imagens do dispositivo.',
      openAppSettings: 'Abrir Configurações do App',
      splitSpread: 'Dividir Esquerda e Direita', applyToAll: 'Aplicar a Todas',
      filters: { original: 'Original', color: 'Cor', enhancedColor: 'Realçada', magicColor: 'Cor Mágica', shadowRemoval: 'Remover Sombras', grayscale: 'Escala de cinza', bw: 'Preto e Branco', document: 'Documento' },
      exportTitle: 'Exportar Scan', saveToLibrary: 'Salvar na Biblioteca', downloadNow: 'Baixar',
    },
    tools: { runTool: 'Processar arquivo' },
    toolsHub: {
      recentMenuLabel: 'Opções de ferramentas recentes',
      viewAllRecent: 'Ver tudo',
      showLessRecent: 'Mostrar menos',
      advancedTitle: 'Ferramentas Avançadas',
      advancedDesc: 'Conversões especializadas, tarja, marca d’água e desbloqueio de PDF.',
      essentialsNote: 'essenciais',
      categories: {
        'pdf-essentials': 'PDF Essenciais',
        'image-tools': 'Ferramentas de Imagem',
        'doc-conversion': 'Conversão de Documentos',
        'file-viewer': 'Leitor de Arquivos',
      },
    },
    documents: { title: 'Documentos', newFolder: 'Nova Pasta', findDuplicates: 'Verificar Duplicados', sortName: 'Nome', sortDate: 'Data', sortSize: 'Tamanho' },
    settings: { title: 'Configurações', language: 'Idioma', appearance: 'Aparência', storageTitle: 'Armazenamento Local', clearAllData: 'Limpar Todos os Dados' },
  },
  'zh-CN': {
    tagline: '离线 PDF 工具箱与文档扫描仪',
    nav: { home: '首页', scanner: '扫描仪', tools: 'PDF 工具', viewer: '文件查看器', documents: '文档', settings: '设置' },
    viewer: {
      title: '文件查看器',
      emptyTitle: '打开文件查看',
      emptyDesc: '从设备选择 PDF、DOCX、XLSX、CSV 或 TXT 文件，或打开最近文档。',
      openLocalPdf: '打开文件',
      readOnlyBadge: '只读预览',
      basicEditBadge: '基础离线编辑',
      offlinePdfBadge: '离线 PDF 阅读器',
      downloadOnlyBadge: '仅支持下载 / 分享',
      pdfTools: 'PDF 工具',
      activePdfReady: '当前 PDF 可直接用于工具：',
      badgePdfMode: '查看 · 搜索 · 书签',
      badgeDocxMode: '离线只读',
      badgeXlsxMode: '多工作表 · 基础编辑',
      badgeCsvMode: '查看 · 基础编辑',
      badgeTxtMode: '离线文本阅读器',
      docxNoticeTitle: '只读离线预览。',
      docxNoticeBody: '您的原始 .docx 文件不会被修改。复杂排版、图表和批注可能与 Word 略有差异。',
      docxWords: '词',
      docxConverting: '正在本地转换 DOCX...',
      docxSearchPlaceholder: '在文档中查找文本...',
      docxPrevMatch: '上一个匹配',
      docxNextMatch: '下一个匹配',
      docxSaveTxt: '保存 .txt 副本',
      docxExportTxt: '导出 .txt',
      docxEmpty: '（此文档没有可读取的文本内容。）',
      docxLoadError: '无法离线读取此 DOCX 文件。文件可能已损坏或受密码保护。',
      docxConversionNotes: '转换说明',
      docxMoreMatches: '显示前 {n} 个匹配项',
      txtNoticeTitle: '只读离线文本。',
      txtNoticeBody: '本地纯文本预览，原始文件不会被修改。',
      txtSearchPlaceholder: '查找文本...',
      txtWords: '词',
      txtChars: '字符',
      txtSaveCopy: '保存副本',
      txtLoadError: '无法离线读取此文本文件。',
      txtEmpty: '（此文本文件为空。）',
      sheetNoticeXlsxTitle: '基础离线编辑。',
      sheetNoticeXlsxBody: '原文件受保护—保存会导出新副本。导出 .xlsx 会移除样式、图表和宏。',
      sheetNoticeCsvTitle: '离线 CSV 编辑。',
      sheetNoticeCsvBody: '原文件受保护—保存会创建新副本。',
      sheetTruncatedCols: '为保证流畅度，显示前 {shown}/{total} 列。保存或导出时会保留全部 {total} 列。',
      sheetCsvActiveOnly: 'CSV 导出仅包含当前工作表：{sheet}',
      sheetParsing: '正在本地解析表格...',
      sheetEmptyError: '此表格文件为空。',
      sheetTooLargeError: '此文件超过 50 MB 离线预览限制。',
      sheetNoSheetsError: '此文件中未找到工作表。',
      sheetLoadError: '无法离线读取此表格文件。文件可能已损坏或加密。',
      sheetSearchPlaceholder: '筛选当前工作表中的行...',
      sheetAddRow: '添加行',
      sheetDeleteRow: '删除行',
      sheetKeepOneRow: '工作表中至少保留一行。',
      sheetSaveCopy: '保存副本',
      sheetUnsaved: '未保存的更改',
      sheetUnsavedMulti: '未保存的更改（{n} 个工作表）',
      sheetRowsCols: '{rows} 行 · {cols} 列',
      unsavedTitle: '放弃未保存的更改？',
      unsavedMessage: '您有未保存的表格更改。现在离开将会丢失这些更改。',
      unsavedDiscard: '放弃并离开',
      unsavedStay: '留在此页',
    },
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
      subtitle: '所有操作均在您的设备离线完成，零上传，支持扫描会话自动恢复与 {count} 项实用工具。',
      shortcuts: {
        scanDoc: '扫描仪', scanDocDesc: '使用自动裁边、去阴影和滤镜扫描文档与照片',
        scanBook: '扫描书籍', scanBookDesc: '双页识别与中缝自动拆分',
        openPdfFile: '打开 PDF', openPdfFileDesc: '从设备选择 PDF 文件并立即打开查看',
        openPdf: '文件查看器', openPdfDesc: '离线打开 PDF、DOCX、XLSX、CSV 和 TXT',
        allTools: '全部工具', allToolsDesc: '{count} 项 PDF、图像与格式转换工具',
        recentDocsDesc: '文件夹、收藏与重复文件检测',
      },
      recoveryBannerTitle: '发现未完成的扫描会话',
      restoreSession: '恢复会话',
      discardSession: '丢弃',
      recentHeading: '最近文档',
      viewAll: '查看全部',
      recentMenuLabel: '最近文档选项',
      viewAllOption: '查看全部',
    },
    scanner: {
      titleDoc: '文档扫描仪', titleBook: '书籍扫描仪', titlePhoto: '照片扫描仪', moreModesLabel: '更多扫描模式',
      modeSingle: '单页模式', modeTwoPage: '双页书籍', modeManual: '手动', modeBatch: '批量', batchModeLabel: '批量模式',
      startCamera: '打开相机', stopCamera: '关闭相机', capture: '拍摄', autoCapture: '自动拍摄',
      importImages: '导入图片', autoDetectEdges: '自动检测边缘', autoDetectSpine: '检测中缝',
      cameraPermissionBlockedDesc: '相机权限已关闭。请前往应用设置允许相机权限，或直接从设备导入图片。',
      openAppSettings: '打开应用设置',
      splitSpread: '拆分为左右页', applyToAll: '应用到全部页面',
      filters: { original: '原图', color: '彩色', enhancedColor: '增强彩色', magicColor: '魔法色彩', shadowRemoval: '去阴影', grayscale: '灰度', bw: '黑白文档', document: '文档增强' },
      exportTitle: '导出扫描件', saveToLibrary: '保存到文档库', downloadNow: '下载',
    },
    tools: { runTool: '开始处理' },
    toolsHub: {
      recentMenuLabel: '最近使用工具选项',
      viewAllRecent: '查看全部',
      showLessRecent: '收起',
      advancedTitle: '高级工具',
      advancedDesc: '专业 PDF 转换、涂黑裁剪、水印与解密工具。',
      essentialsNote: '核心',
      categories: {
        'pdf-essentials': 'PDF 必备工具',
        'image-tools': '图像工具',
        'doc-conversion': '文档转换',
        'file-viewer': '文件查看器',
      },
    },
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
