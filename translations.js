// ملف الترجمات - يحتوي على جميع النصوص باللغتين العربية والإنجليزية
const translations = {
    ar: {
        // عنوان التطبيق
        appTitle: "Shark PDF",
        
        // القائمة الجانبية
        compress: "ضغط",
        convert: "تحويل",
        merge: "دمج",
        
        // أزرار القائمة السفلية
        settings: "الإعدادات",
        aboutProgram: "حول البرنامج",
    developedBy: "",
        
        // عناوين الأدوات
        compressPDF: "ضغط PDF",
        compressPDFSubtitle: "تقليل حجم الملف مع الحفاظ على أفضل جودة ممكنة.",
        convertToPDF: "تحويل الى PDF",
        convertToPDFSubtitle: "تحويل الصور بسهولة إلى ملف PDF.",
        mergePDF: "دمج PDF",
        mergePDFSubtitle: "دمج ملفات PDF متعددة في ملف واحد.",
        
        // منطقة رفع الملفات
        dragDropFiles: "أو قم بسحب الملفات وإفلاتها هنا",
        chooseFiles: "اختر ملفات",
        
        // قائمة الملفات
        dragToReorder: "اسحب الملفات لترتيبها حسب رغبتك",
        insertFiles: "إدراج ملفات",
        totalFiles: "إجمالي الملفات:",
        pages: "صفحات",
        page: "الصفحة",
        
        // إعدادات الضغط
        compressionLevel: "جودة الضغط",
        low: "منخفض",
        lowForScreen: "منخفض (للشاشة)",
        medium: "متوسط",
        mediumForBooks: "متوسط (للكتب)",
        high: "عالي",
        highForPrint: "عالي (للطباعة)",
        small: "صغير",
        large: "كبير",
        
        // أوضاع الضغط
        compressionMode: "وضع الضغط",
        individualCompression: "ضغط مفرد",
        mergedCompression: "ضغط مدمج",
        
        // أوضاع التحويل
        conversionMode: "وضع التحويل",
        individualConversion: "تحويل مفرد",
        mergedConversion: "تحويل مدمج",
        
        // خيارات الحفظ
        saveOptions: "خيارات الحفظ",
        browse: "استعراض...",
        sameFolder: "نفس المجلد",
        
        // الأزرار
        reset: "إعادة",
        applyCompression: "تطبيق الضغط",
        convertToPDFBtn: "تحويل إلى PDF",
        mergePDFBtn: "دمج PDF",
        openFolder: "فتح المجلد",
        
        // modal الإعدادات
        settingsTitle: "الإعدادات",
        appearanceAndDisplay: "المظهر والعرض",
        windowSize: "حجم نافذة التطبيق",
        compactSize: "صغير",
        largeSize: "كبير",
        windowSizeDescription: "اختر حجم نافذة التطبيق حسب تفضيلك. الحجم الكبير يوفر رؤية أفضل للتفاصيل، بينما الحجم الصغير يوفر مساحة أكبر على الشاشة.",
        advancedSettings: "إعدادات متقدمة",
        defaultCompressionQuality: "جودة الضغط الافتراضية",
        defaultCompressionQualityDesc: "تحديد جودة الضغط المفضلة عند فتح التطبيق",
        language: "اللغة",
        languageDesc: "اختر لغة واجهة التطبيق",
        arabic: "العربية",
        english: "English",
        resetSettings: "إعادة تعيين",
        saveChanges: "حفظ التغييرات",
        
        // عناصر التحكم بالمعاينة
        editFiles: "تعديل الملفات",
        editRotation: "تعديل التدوير",
        editAndReorderPages: "تعديل وترتيب الصفحات",
        reorder: "ترتيب",
        prevPage: "الصفحة السابقة",
        nextPage: "الصفحة التالية",
        rotateLeft: "تدوير لليسار",
        rotateRight: "تدوير لليمين",
        zoomIn: "تكبير",
        zoomOut: "تصغير",
        saved: "تم الحفظ",
        resetDone: "تمت إعادة التعيين",
        confirmReset: "هل تريد إعادة تعيين جميع الإعدادات إلى القيم الافتراضية؟",
        
        // modal حول البرنامج
        aboutTitle: "حول Shark PDF",
        version: "الإصدار",
        viewChangelog: "عرض سجل التحديثات",
        licenseText: "هذا البرنامج مرخص تحت رخصة AGPL v3 - مفتوح المصدر.",
        aboutDeveloper: "عن المطور",
        aboutDeveloperText: "تم تطوير Shark PDF بواسطة ياسر صغير. وُلِد هذا المشروع من الحاجة إلى أداة PDF سريعة، آمنة، وتحترم الخصوصية، تعمل بالكامل دون اتصال بالإنترنت. بصفتي المطور، ركزت على بناء تجربة مستخدم نظيفة وعرض خبرتي في تطوير تطبيقات سطح المكتب.",
        myGitHubProfile: "ملفي الشخصي في GitHub",
        myLinkedInProfile: "ملفي الشخصي في LinkedIn",
        projectLinks: "روابط المشروع",
        projectLinksDesc: "هذا المشروع مفتوح المصدر بالكامل. نرحب بمساهماتك وتقارير الأخطاء.",
        sourceCodeOnGitHub: "الكود المصدري للمشروع على GitHub",
        reportBugOrSuggestFeature: "الإبلاغ عن خطأ أو اقتراح ميزة (Issues)",
        licensing: "التراخيص",
        licensingDesc: "هذا البرنامج (Shark PDF) مرخص بموجب رخصة GNU AGPLv3، التزاماً بمتطلبات البرامج التي يعتمد عليها.",
        usesOpenSource: "يستخدم هذا التطبيق البرامج المفتوحة المصدر التالية:",
        toolsAndTechnologies: "الأدوات والتقنيات المستخدمة",
        electronDesc: "Electron (MIT License)",
        ghostscriptDesc: "Ghostscript (GNU AGPLv3)",
        pdfLibDesc: "pdf-lib (MIT License)",
        pdfMergerDesc: "pdf-merger-js (MIT License)",
        tailwindDesc: "Tailwind CSS (MIT License)",
        myLinks: "روابطي",
        
        // الرسائل
        processing: "جاري المعالجة...",
        completed: "تم بنجاح!",
        operationSuccess: "تمت العملية بنجاح!",
        savedIn: "تم الحفظ في:",
        savedInFolder: "تم الحفظ في المجلد:",
        openFolder: "فتح المجلد",
        operationFailed: "فشلت العملية",
        unexpectedError: "حدث خطأ غير متوقع",
        technicalDetails: "تفاصيل تقنية",
        compressed: "ضغط",
        converted: "تحويل",
        filesSuccessfully: "ملف بنجاح",
        andFailed: "وفشل",
        files: "ملف",
        error: "حدث خطأ",
        compressing: "جاري الضغط...",
        converting: "جاري التحويل...",
        merging: "جاري الدمج...",
        loadingFiles: "جاري تحميل الملفات...",
        duplicatesIgnored: "تم تجاهل الملفات المكررة.",
        filesIgnored: "تم تجاهل",
        ofFiles: "من الملفات (مكررة أو غير صالحة).",
        failedToLoadPreviews: "فشل تحميل معاينات الصفحات:",
        failedToLoadPreview: "فشل تحميل المعاينة:",
        
        // رسائل الأخطاء
        noFilesSelected: "لم يتم اختيار أي ملفات",
        invalidFileType: "نوع الملف غير صالح",
        processingFailed: "فشلت عملية المعالجة",
        
        // رسائل النجاح
        compressionSuccess: "تم ضغط الملفات بنجاح",
        conversionSuccess: "تم تحويل الملفات بنجاح",
        mergeSuccess: "تم دمج الملفات بنجاح",
        
        // معلومات إضافية
        fileSize: "حجم الملف",
        originalSize: "الحجم الأصلي",
        compressedSize: "الحجم بعد الضغط",
        saved: "تم الحفظ",
        
        // خيارات إضافية
        viewMode: "وضع العرض",
        listView: "عرض قائمة",
        gridView: "عرض شبكي",
        
        // معلومات الصفحات
        page: "صفحة",
        of: "من",
        
        // أزرار إضافية
        remove: "إزالة",
        rotate: "تدوير",
        cancel: "إلغاء",
        ok: "موافق",
        yes: "نعم",
        no: "لا",
        
        // نصائح
        tip: "نصيحة",
        info: "معلومة",
        warning: "تحذير",
        
        // رسالة الترحيب
        welcomeTitle: "مرحباً بك في Shark PDF",
        welcomeMessage: "اختر حجم النافذة المناسب لشاشتك",
        welcomeNote: "يمكنك تغيير الحجم لاحقاً من الإعدادات",
        dontShowAgain: "لا تظهر هذه الرسالة مرة أخرى",
        selectSize: "اختر الحجم",
        
        // نصوص إضافية للأدوات
        addMoreFiles: "إدراج ملفات",
        dragToReorderFiles: "اسحب الملفات لترتيبها حسب رغبتك",
        totalFilesCount: "إجمالي الملفات:",
        compressionQualityLabel: "جودة الضغط",
        settingsButton: "الإعدادات",

        // Update Notification
        updateAvailableTitle: "تحديث جديد متوفر",
        updateAvailableMsg: "يتوفر إصدار جديد ({version}). هل ترغب في تحميله الآن؟",
        downloadNow: "تحميل الآن",
        remindLater: "لاحقاً",
        skipVersion: "لا تذكرني بهذا الإصدار مرة أخرى",

        // What's New Modal
        whatsNewTitle: "ما الجديد في هذا التحديث؟",
        whatsNewHeader: "أبرز الميزات الجديدة في الإصدار {version}:",
        whatsNewFeature1: "نظام اختيار اللغة في المثبت (Installer).",
        whatsNewFeature2: "دعم كامل للغتين العربية والإنجليزية في واجهة التطبيق.",
        whatsNewFeature3: "تحسينات كبيرة في الأمان والأداء.",
        whatsNewFeature4: "إضافة نافذة \"ما الجديد\" لإعلامك بالتحديثات المستقبلية!",
        whatsNewUnderstand: "رائع! فهمت",
    },
    en: {
        // Application Title
        appTitle: "Shark PDF",
        
        // Sidebar Menu
        compress: "Compress",
        convert: "Convert",
        merge: "Merge",
        
        // Bottom Menu Buttons
        settings: "Settings",
        aboutProgram: "About",
    developedBy: "",
        
        // Tool Titles
        compressPDF: "Compress PDF",
        compressPDFSubtitle: "Reduce file size while maintaining the best possible quality.",
        convertToPDF: "Convert to PDF",
        convertToPDFSubtitle: "Easily convert images to PDF file.",
        mergePDF: "Merge PDF",
        mergePDFSubtitle: "Merge multiple PDF files into one.",
        
        // Upload Area
        dragDropFiles: "Or drag and drop files here",
        chooseFiles: "Choose Files",
        
        // File List
        dragToReorder: "Drag files to reorder them as you like",
        insertFiles: "Insert Files",
        totalFiles: "Total Files:",
        pages: "pages",
        page: "Page",
        
        // Compression Settings
        compressionLevel: "Compression Quality",
        low: "Low",
        lowForScreen: "Low (For Screen)",
        medium: "Medium",
        mediumForBooks: "Medium (For Books)",
        high: "High",
        highForPrint: "High (For Print)",
        small: "Small",
        large: "Large",
        
        // Compression Modes
        compressionMode: "Compression Mode",
        individualCompression: "Individual",
        mergedCompression: "Merged",
        
        // Conversion Modes
        conversionMode: "Conversion Mode",
        individualConversion: "Individual",
        mergedConversion: "Merged",
        
        // Save Options
        saveOptions: "Save Options",
        browse: "Browse...",
        sameFolder: "Same Folder",
        
        // Buttons
        reset: "Reset",
        applyCompression: "Apply Compression",
        convertToPDFBtn: "Convert to PDF",
        mergePDFBtn: "Merge PDF",
        openFolder: "Open Folder",
        
        // Settings Modal
        settingsTitle: "Settings",
        appearanceAndDisplay: "Appearance and Display",
        windowSize: "Application Window Size",
        compactSize: "Small",
        largeSize: "Large",
        windowSizeDescription: "Choose the application window size according to your preference. The large size provides better visibility of details, while the small size provides more screen space.",
        advancedSettings: "Advanced Settings",
        defaultCompressionQuality: "Default Compression Quality",
        defaultCompressionQualityDesc: "Set the preferred compression quality when opening the application",
        language: "Language",
        languageDesc: "Choose the application interface language",
        arabic: "العربية",
        english: "English",
        resetSettings: "Reset",
        saveChanges: "Save Changes",
        
        // Preview Controls
        editFiles: "Edit Files",
        editRotation: "Edit Rotation",
        editAndReorderPages: "Edit and Reorder Pages",
        reorder: "Reorder",
        prevPage: "Previous Page",
        nextPage: "Next Page",
        rotateLeft: "Rotate Left",
        rotateRight: "Rotate Right",
        zoomIn: "Zoom In",
        zoomOut: "Zoom Out",
        saved: "Saved",
        resetDone: "Reset Done",
        confirmReset: "Do you want to reset all settings to default values?",
        
        // About Modal
        aboutTitle: "About Shark PDF",
        version: "Version",
        viewChangelog: "View Changelog",
        licenseText: "This program is licensed under the AGPL v3 license - open source.",
        aboutDeveloper: "About the Developer",
        aboutDeveloperText: "Shark PDF was developed by Yasir Sagheer. This project was born from the need for a fast, secure, and privacy-focused PDF tool that operates completely offline. As the developer, I focused on building a clean user experience and showcasing my expertise in desktop app development.",
        myGitHubProfile: "My GitHub Profile",
        myLinkedInProfile: "My LinkedIn Profile",
        projectLinks: "Project Links",
        projectLinksDesc: "This project is fully open-source. Contributions and bug reports are welcome.",
        sourceCodeOnGitHub: "Source Code on GitHub",
        reportBugOrSuggestFeature: "Report a Bug or Suggest a Feature (Issues)",
        licensing: "Licensing",
        licensingDesc: "This program (Shark PDF) is licensed under the GNU AGPLv3 license, in compliance with the requirements of its dependencies.",
        usesOpenSource: "This application uses the following open-source software:",
        toolsAndTechnologies: "Tools and Technologies Used",
        electronDesc: "Electron (MIT License)",
        ghostscriptDesc: "Ghostscript (GNU AGPLv3)",
        pdfLibDesc: "pdf-lib (MIT License)",
        pdfMergerDesc: "pdf-merger-js (MIT License)",
        tailwindDesc: "Tailwind CSS (MIT License)",
        myLinks: "My Links",
        
        // Messages
        processing: "Processing...",
        completed: "Completed Successfully!",
        operationSuccess: "Operation Completed Successfully!",
        savedIn: "Saved in:",
        savedInFolder: "Saved in folder:",
        openFolder: "Open Folder",
        operationFailed: "Operation Failed",
        unexpectedError: "An unexpected error occurred",
        technicalDetails: "Technical Details",
        compressed: "Compressed",
        converted: "Converted",
        filesSuccessfully: "file(s) successfully",
        andFailed: "and",
        files: "failed",
        error: "An Error Occurred",
        compressing: "Compressing...",
        converting: "Converting...",
        merging: "Merging...",
        loadingFiles: "Loading files...",
        duplicatesIgnored: "Duplicate files ignored.",
        filesIgnored: "Ignored",
        ofFiles: "file(s) (duplicate or invalid).",
        failedToLoadPreviews: "Failed to load page previews:",
        failedToLoadPreview: "Failed to load preview:",
        
        // Error Messages
        noFilesSelected: "No files selected",
        invalidFileType: "Invalid file type",
        processingFailed: "Processing failed",
        
        // Success Messages
        compressionSuccess: "Files compressed successfully",
        conversionSuccess: "Files converted successfully",
        mergeSuccess: "Files merged successfully",
        
        // Additional Information
        fileSize: "File Size",
        originalSize: "Original Size",
        compressedSize: "Compressed Size",
        saved: "Saved",
        
        // Additional Options
        viewMode: "View Mode",
        listView: "List View",
        gridView: "Grid View",
        
        // Page Information
        page: "Page",
        of: "of",
        
        // Additional Buttons
        remove: "Remove",
        rotate: "Rotate",
        cancel: "Cancel",
        ok: "OK",
        yes: "Yes",
        no: "No",
        
        // Tips
        tip: "Tip",
        info: "Info",
        warning: "Warning",
        
        // Welcome Message
        welcomeTitle: "Welcome to Shark PDF",
        welcomeMessage: "Choose the window size that suits your screen",
        welcomeNote: "You can change the size later from Settings",
        dontShowAgain: "Don't show this message again",
        selectSize: "Select Size",
        
        // Additional Tool Texts
        addMoreFiles: "Insert Files",
        dragToReorderFiles: "Drag files to reorder them as you like",
        totalFilesCount: "Total Files:",
        compressionQualityLabel: "Compression Quality",
        settingsButton: "Settings",

        // Update Notification
        updateAvailableTitle: "Update Available",
        updateAvailableMsg: "A new version ({version}) is available. Do you want to download it now?",
        downloadNow: "Download Now",
        remindLater: "Later",
        skipVersion: "Don't show again for this version",

        // What's New Modal
        whatsNewTitle: "What's New in This Update?",
        whatsNewHeader: "Highlights of the new features in version {version}:",
        whatsNewFeature1: "Language selection system in the installer.",
        whatsNewFeature2: "Full support for Arabic and English in the application interface.",
        whatsNewFeature3: "Significant improvements in security and performance.",
        whatsNewFeature4: "Added a \"What's New\" window to inform you about future updates!",
        whatsNewUnderstand: "Great! I understand",
    }
};

// الروابط (Links)
const links = {
    github: "https://github.com/sagheerys",
    linkedIn: "https://www.linkedin.com/in/yasir-sagheer-0789a9bb/",
    changelog: "https://github.com/sagheerys/shark-pdf/blob/main/CHANGELOG.md",
    sourceCode: "https://github.com/sagheerys/shark-pdf",
    issues: "https://github.com/sagheerys/shark-pdf/issues"
};

// Function to get the current translation
function getCurrentLanguage() {
    return localStorage.getItem('appLanguage') || 'ar';
}

// Set language function
function setLanguage(lang) {
    localStorage.setItem('appLanguage', lang);
}

// Function to get the translated text
function t(key) {
    const lang = getCurrentLanguage();
    return translations[lang][key] || translations['ar'][key] || key;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { translations, getCurrentLanguage, setLanguage, t };
}

// تصدير للمتصفح (Browser)
if (typeof window !== 'undefined') {
    window.translations = translations;
    window.getCurrentLanguage = getCurrentLanguage;
    window.setLanguage = setLanguage;
    window.t = t;
}
