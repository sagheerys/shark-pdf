const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const { PDFDocument, PDFInvalidPasswordError, degrees } = require('pdf-lib'); 
const os = require('os');

app.disableHardwareAcceleration();

// ===== Error Logging and Security System =====

// ===== Privacy Settings =====
const PRIVACY_SETTINGS = {
    enableErrorLogging: false,        // Disabled by default to protect privacy
    logFilePaths: false,               // Do not log file paths
    cleanupImmediately: true,          // Immediate cleanup of temporary files
    keepTempFilesForHours: 0           // 0 = Immediate cleanup
};

// Error log file path (used only if enabled)
const LOG_DIR = path.join(app.getPath('userData'), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'error-log.txt');
const TEMP_FILES = new Set(); // Track temporary files

// Create logs directory if it doesn't exist (only if enabled)
if (PRIVACY_SETTINGS.enableErrorLogging && !fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

// Privacy-enhanced error logging function
function logError(context, error, additionalInfo = {}) {
    const timestamp = new Date().toISOString();
    
    // Always print to the developer's console
    console.error(`[${timestamp}] [${context}]`, error.message);
    
    // If logging is disabled, stop here
    if (!PRIVACY_SETTINGS.enableErrorLogging) {
        return;
    }
    
    // Remove any file paths from the additional info
    const sanitizedInfo = { ...additionalInfo };
    delete sanitizedInfo.filePath;
    delete sanitizedInfo.filePaths;
    delete sanitizedInfo.tempFile;
    delete sanitizedInfo.outputPath;
    
    // Clean error message from file names
    const sanitizedMessage = error.message.replace(/[\/\\][\w\-. ]+\.(pdf|png|jpg|jpeg)/gi, '[FILE]');
    
    const logEntry = {
        timestamp,
        context,
        error: {
            message: sanitizedMessage,
            code: error.code,
            type: error.name
        },
        ...sanitizedInfo
    };
    
    const logLine = `\n[${timestamp}] [${context}]\n${JSON.stringify(logEntry, null, 2)}\n${'='.repeat(80)}\n`;
    
    try {
        fs.appendFileSync(LOG_FILE, logLine, 'utf8');
        console.log(`[ERROR LOGGED] ${context}`);
    } catch (logWriteError) {
        console.error('[CRITICAL] Failed to write to log file:', logWriteError);
    }
}

// Security-enhanced temporary file cleanup function
function cleanupTempFiles() {
    console.log(`🗑️  Cleaning ${TEMP_FILES.size} temp files...`);
    console.log(`📍 Location: Windows Temp folder only`);
    console.log(`✅ Your original files are 100% safe`);
    
    const tempDir = os.tmpdir();
    let cleaned = 0;
    let failed = 0;
    
    TEMP_FILES.forEach(filePath => {
        try {
            // Double-check: only files in Temp and with a specific prefix
            const isInTempDir = filePath.startsWith(tempDir);
            const isTempFile = filePath.includes('thumb-') || 
                             filePath.includes('preview-') || 
                             filePath.includes('gs-');
            
            if (isInTempDir && isTempFile) {
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                    cleaned++;
                    console.log(`✅ Deleted: ${path.basename(filePath)}`);
                }
            } else {
                console.warn(`⚠️  Skipped (not temp file): ${path.basename(filePath)}`);
            }
            TEMP_FILES.delete(filePath);
        } catch (error) {
            failed++;
            console.error(`❌ Failed to delete ${path.basename(filePath)}:`, error.message);
        }
    });
    
    console.log(`✅ Cleanup complete - Deleted: ${cleaned}, Failed: ${failed}`);
    console.log(`🔒 Original PDF files untouched`);
}

// Cleanup on app quit
app.on('before-quit', () => {
    cleanupTempFiles();
});

// Cleanup old temporary files (privacy and security enhanced)
function cleanupOldTempFiles() {
    const tmpDir = os.tmpdir();
    const now = Date.now();
    const maxAge = PRIVACY_SETTINGS.keepTempFilesForHours * 60 * 60 * 1000; // Based on settings
    
    // If the setting is 0, delete immediately
    const shouldCleanup = PRIVACY_SETTINGS.cleanupImmediately || maxAge === 0;
    
    if (!shouldCleanup && maxAge > 0) {
        console.log(`⏳ Temp files will be cleaned after ${PRIVACY_SETTINGS.keepTempFilesForHours} hours`);
        return;
    }
    
    try {
        const files = fs.readdirSync(tmpDir);
        let cleaned = 0;
        
        files.forEach(file => {
            // Only files created by this application
            if (file.startsWith('thumb-') || file.startsWith('preview-') || file.startsWith('gs-')) {
                const filePath = path.join(tmpDir, file);
                try {
                    const stats = fs.statSync(filePath);
                    const shouldDelete = maxAge === 0 || (now - stats.mtimeMs > maxAge);
                    
                    if (shouldDelete) {
                        fs.unlinkSync(filePath);
                        cleaned++;
                    }
                } catch (error) {
                    // Ignore errors - the file might have been deleted already
                }
            }
        });
        
        if (cleaned > 0) {
            console.log(`🗑️  Deleted ${cleaned} old temp files (preview images only)`);
            console.log(`✅ Your personal files untouched`);
        }
    } catch (error) {
        console.error('⚠️  Error cleaning temp files:', error.message);
    }
}

// Cleanup old files on app start
cleanupOldTempFiles();

// File size validation function
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB
function validateFileSize(filePath) {
    try {
        const stats = fs.statSync(filePath);
        if (stats.size > MAX_FILE_SIZE) {
            return {
                valid: false,
                error: `حجم الملف كبير جداً (${(stats.size / 1024 / 1024).toFixed(2)} MB). الحد الأقصى المسموح: 500 MB`
            };
        }
        if (stats.size === 0) {
            return {
                valid: false,
                error: 'الملف فارغ أو تالف'
            };
        }
        return { valid: true, size: stats.size };
    } catch (error) {
        logError('validateFileSize', error, { filePath });
        return {
            valid: false,
            error: 'لا يمكن قراءة معلومات الملف'
        };
    }
}

// File type validation function
function validateFileType(filePath, allowedExtensions) {
    const ext = path.extname(filePath).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
        return {
            valid: false,
            error: `نوع الملف غير مدعوم. الأنواع المسموحة: ${allowedExtensions.join(', ')}`
        };
    }
    return { valid: true };
}

// Comprehensive error handling function (privacy-enhanced)
function handleOperationError(operation, error, context = {}) {
    // Remove file information from the context
    const sanitizedContext = {
        operation: context.operation,
        fileCount: context.filePaths?.length || context.files?.length || 1,
        // No paths, no filenames
    };
    
    logError(operation, error, sanitizedContext);
    
    // Clean up any temporary files in case of an error
    if (context.tempFile && fs.existsSync(context.tempFile)) {
        try {
            fs.unlinkSync(context.tempFile);
            TEMP_FILES.delete(context.tempFile);
            console.log('🗑️  Temp file deleted after error');
        } catch (cleanupError) {
            console.error('⚠️  Failed to delete temp file:', cleanupError.message);
        }
    }
    
    // Return appropriate error message to user (without sensitive information)
    const sanitizedMessage = error.message.replace(/[\/\\][\w\-. ]+\.(pdf|png|jpg|jpeg)/gi, '[ملف]');
    
    return {
        success: false,
        message: getUserFriendlyErrorMessage(error),
        technicalDetails: PRIVACY_SETTINGS.enableErrorLogging ? sanitizedMessage : undefined
    };
}

// Function to convert technical errors into understandable messages
function getUserFriendlyErrorMessage(error) {
    const errorMessage = error.message.toLowerCase();
    
    if (error instanceof PDFInvalidPasswordError || errorMessage.includes('password')) {
        return '🔒 الملف محمي بكلمة مرور. يرجى إزالة الحماية أولاً.';
    }
    
    if (errorMessage.includes('enoent') || errorMessage.includes('not found')) {
        return '📂 لا يمكن العثور على الملف. قد يكون تم حذفه أو نقله.';
    }
    
    if (errorMessage.includes('eacces') || errorMessage.includes('permission')) {
        return '🚫 لا توجد صلاحية للوصول إلى الملف. يرجى التحقق من الصلاحيات.';
    }
    
    if (errorMessage.includes('enospc') || errorMessage.includes('space')) {
        return '💾 مساحة التخزين ممتلئة. يرجى توفير مساحة كافية.';
    }
    
    if (errorMessage.includes('corrupted') || errorMessage.includes('invalid')) {
        return '⚠️ الملف تالف أو غير صالح. يرجى استخدام ملف آخر.';
    }
    
    if (errorMessage.includes('timeout')) {
        return '⏱️ انتهت مهلة العملية. حاول مع ملف أصغر حجماً.';
    }
    
    return '❌ حدث خطأ غير متوقع أثناء المعالجة. يرجى المحاولة مرة أخرى.';
}

// ===== Language Settings Management =====

// Settings file path
const SETTINGS_DIR = path.join(app.getPath('appData'), 'Shark PDF');
const SETTINGS_FILE = path.join(SETTINGS_DIR, 'settings.json');

// Read language settings
function getLanguageSettings() {
    try {
        if (fs.existsSync(SETTINGS_FILE)) {
            const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
            const settings = JSON.parse(data);
            return {
                language: settings.language || 'ar',
                firstRun: settings.firstRun !== false
            };
        }
    } catch (error) {
        console.log('خطأ في قراءة إعدادات اللغة:', error.message);
    }
    
    // Default settings
    return {
        language: 'ar',
        firstRun: true
    };
}

// Save language settings
function saveLanguageSettings(language) {
    try {
        if (!fs.existsSync(SETTINGS_DIR)) {
            fs.mkdirSync(SETTINGS_DIR, { recursive: true });
        }
        
        const settings = {
            language: language,
            firstRun: false
        };
        
        fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
        return true;
    } catch (error) {
        console.error('خطأ في حفظ إعدادات اللغة:', error.message);
        return false;
    }
}

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 880,
        minWidth: 940,
        minHeight: 700,
        icon: path.join(__dirname, 'icon.ico'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        }
    });

    mainWindow.loadFile('index.html');
    mainWindow.setMenu(null);

    // Auto-update logic
    autoUpdater.autoDownload = false;

    autoUpdater.on('update-available', (info) => {
        mainWindow.webContents.send('update_available', info.version);
    });

    setTimeout(() => {
        autoUpdater.checkForUpdates();
    }, 3000);
}

app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// Window resize handler
ipcMain.on('resize-window', (event, mode) => {
    if (!mainWindow) return;
    
    if (mode === 'compact') {
        // Medium size suitable for compact mode with excellent layout
        mainWindow.setSize(1080, 720);
        mainWindow.setMinimumSize(900, 650);
    } else {
        // Large size for big screens (default mode)
        mainWindow.setSize(1280, 880);
        mainWindow.setMinimumSize(940, 700);
    }
    mainWindow.center();
});

function getUniqueOutputPath(directory, prefix, extension) {
    let counter = 1;
    let newPath = path.join(directory, `${prefix}${extension}`);
    const originalPrefix = prefix;

    while (fs.existsSync(newPath)) {
        newPath = path.join(directory, `${originalPrefix} (${counter})${extension}`);
        counter++;
    }
    return newPath;
}

function handleGhostscriptError(error, stderr, context = {}) {
    // Remove file information from the context for privacy
    const sanitizedContext = { ...context };
    delete sanitizedContext.filePath;
    delete sanitizedContext.filePaths;
    
    logError('Ghostscript', error, { stderr: stderr ? 'Error occurred' : '', ...sanitizedContext });
    
    console.error(`Ghostscript exec error: ${error.message}`);
    if (stderr) console.error(`Ghostscript stderr: [محتوى الخطأ]`);
    
    if (stderr.includes('invalidfileaccess') || stderr.toLowerCase().includes('password')) {
        return { 
            success: false, 
            message: '🔒 الملف محمي بكلمة مرور. يرجى إزالة الحماية أولاً.',
            technicalDetails: stderr
        };
    }
    
    if (stderr.includes('undefinederror') || stderr.includes('Error')) {
        return { 
            success: false, 
            message: '⚠️ الملف تالف أو غير متوافق مع المعالجة.',
            technicalDetails: stderr
        };
    }
    
    if (stderr.toLowerCase().includes('memory') || stderr.toLowerCase().includes('allocation')) {
        return {
            success: false,
            message: '💾 ذاكرة غير كافية لمعالجة هذا الملف. حاول مع ملف أصغر.',
            technicalDetails: stderr
        };
    }
    
    return { 
        success: false, 
        message: '❌ حدث خطأ أثناء معالجة الملف بواسطة Ghostscript.',
        technicalDetails: error.message
    };
}

// ===== IPC Handlers for Language =====

// Read language settings
ipcMain.handle('get-language-settings', async () => {
    return getLanguageSettings();
});

// Save language settings
ipcMain.handle('save-language-settings', async (event, language) => {
    return saveLanguageSettings(language);
});

ipcMain.handle('show-save-dialog', async (event, options) => {
    if (options.properties && options.properties.includes('openDirectory')) {
        return await dialog.showOpenDialog(mainWindow, options);
    }
    return await dialog.showSaveDialog(mainWindow, options);
});

ipcMain.handle('compress-files', async (event, { filePaths, level, saveMode, savePath, compressMode }) => {
    try {
        if (!filePaths || filePaths.length === 0) {
            return { success: false, message: '⚠️ لم يتم تحديد أي ملفات للضغط.' };
        }

        // Validate all files before starting
        for (const filePath of filePaths) {
            const sizeCheck = validateFileSize(filePath);
            if (!sizeCheck.valid) {
                return { success: false, message: sizeCheck.error, filePath };
            }
            
            const typeCheck = validateFileType(filePath, ['.pdf']);
            if (!typeCheck.valid) {
                return { success: false, message: typeCheck.error, filePath };
            }
        }

        const dpiSettings = { '1': '72', '2': '150', '3': '300' };
        const dpi = dpiSettings[level] || '150';
        const binPath = app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, 'bin');
        const gsPath = path.join(binPath, 'gswin64c.exe');
        
        // Check if Ghostscript exists
        if (!fs.existsSync(gsPath)) {
            return { 
                success: false, 
                message: '❌ لم يتم العثور على Ghostscript. يرجى إعادة تثبيت التطبيق.' 
            };
        }

        if (compressMode === 'merged') {
        const outputPath = saveMode === 'choose' 
            ? savePath
            : getUniqueOutputPath(path.dirname(filePaths[0]), 'compressed_merged', '.pdf');

        const command = `"${gsPath}" -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dColorImageResolution=${dpi} -dGrayImageResolution=${dpi} -dMonoImageResolution=${dpi} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" ${filePaths.map(p => `"${p}"`).join(' ')}`;

            return new Promise((resolve) => {
                exec(command, { cwd: binPath }, (error, stdout, stderr) => {
                    if (error) return resolve(handleGhostscriptError(error, stderr, { filePaths, compressMode: 'merged' }));
                    if (stderr) console.warn(`Ghostscript Warning: ${stderr}`);
                    resolve({ success: true, path: outputPath });
                });
            });
        }

        if (compressMode === 'individual') {
            let successCount = 0;
            let failureCount = 0;
            const outputDir = saveMode === 'choose' ? savePath : path.dirname(filePaths[0]);

            for (const [index, filePath] of filePaths.entries()) {
                const originalName = path.basename(filePath, path.extname(filePath));
                const outputPath = getUniqueOutputPath(outputDir, `${originalName}_compressed`, '.pdf');
                const command = `"${gsPath}" -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dColorImageResolution=${dpi} -dGrayImageResolution=${dpi} -dMonoImageResolution=${dpi} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${filePath}"`;

                const result = await new Promise((resolve) => {
                    exec(command, { cwd: binPath }, (error, stdout, stderr) => {
                        if (error) resolve(handleGhostscriptError(error, stderr, { filePath, compressMode: 'individual' }));
                        else resolve({ success: true });
                    });
                });

                if (result.success) successCount++;
                else failureCount++;
                
                mainWindow.webContents.send('compress-progress', {
                    processed: index + 1,
                    total: filePaths.length
                });
            }
            return { success: true, path: outputDir, successCount, failureCount };
        }
    } catch (error) {
        return handleOperationError('compress-files', error, { filePaths, level, compressMode });
    }
});

ipcMain.handle('convert-files', async (event, { files, saveMode, savePath, convertMode = 'merged' }) => {
    try {
        if (!files || files.length === 0) {
            return { success: false, message: '⚠️ لم يتم تحديد أي ملفات للتحويل.' };
        }

        // Validate all files before starting
        for (const file of files) {
            const sizeCheck = validateFileSize(file.path);
            if (!sizeCheck.valid) {
                return { success: false, message: sizeCheck.error, filePath: file.path };
            }
            
            const typeCheck = validateFileType(file.path, ['.png', '.jpg', '.jpeg']);
            if (!typeCheck.valid) {
                return { success: false, message: typeCheck.error, filePath: file.path };
            }
        }

        if (convertMode === 'individual') {
            const outputDir = saveMode === 'choose' ? savePath : path.dirname(files[0].path);
            let successCount = 0;
            let failureCount = 0;

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                try {
                    const pdfDoc = await PDFDocument.create();
                    const imageBytes = fs.readFileSync(file.path);
                    let image;
                    if (file.path.toLowerCase().endsWith('.png')) {
                        image = await pdfDoc.embedPng(imageBytes);
                    } else {
                        image = await pdfDoc.embedJpg(imageBytes);
                    }

                    const isSideways = file.rotation === 90 || file.rotation === 270;
                    const page = pdfDoc.addPage(isSideways ? [image.height, image.width] : [image.width, image.height]);

                    if (file.rotation !== 0) page.setRotation(degrees(file.rotation));
                    
                    const { width, height } = page.getSize();
                    page.drawImage(image, {
                        x: width / 2 - (isSideways ? image.height : image.width) / 2,
                        y: height / 2 - (isSideways ? image.width : image.height) / 2,
                        width: image.width,
                        height: image.height,
                    });

                    const pdfBytes = await pdfDoc.save();
                    const baseName = path.basename(file.path, path.extname(file.path));
                    const outputPath = getUniqueOutputPath(outputDir, baseName, '.pdf');
                    fs.writeFileSync(outputPath, pdfBytes);
                    successCount++;
                    
                    // Send process progress
                    event.sender.send('convert-progress', { processed: i + 1, total: files.length });
                } catch (imageError) {
                    logError('convert-files-individual', imageError, { filePath: file.path });
                    console.error(`Could not process image ${file.path}:`, imageError);
                    failureCount++;
                }
            }

            return { success: true, path: outputDir, successCount, failureCount };
        } else {
            // Merged conversion: all images in one PDF
            const pdfDoc = await PDFDocument.create();
            for (const file of files) {
                try {
                    const imageBytes = fs.readFileSync(file.path);
                    let image;
                    if (file.path.toLowerCase().endsWith('.png')) {
                        image = await pdfDoc.embedPng(imageBytes);
                    } else {
                        image = await pdfDoc.embedJpg(imageBytes);
                    }

                    const isSideways = file.rotation === 90 || file.rotation === 270;
                    const page = pdfDoc.addPage(isSideways ? [image.height, image.width] : [image.width, image.height]);

                    if (file.rotation !== 0) page.setRotation(degrees(file.rotation));
                    
                    const { width, height } = page.getSize();
                    page.drawImage(image, {
                        x: width / 2 - (isSideways ? image.height : image.width) / 2,
                        y: height / 2 - (isSideways ? image.width : image.height) / 2,
                        width: image.width,
                        height: image.height,
                    });

                } catch (imageError) {
                    logError('convert-files-merged', imageError, { filePath: file.path });
                    console.error(`Could not process image ${file.path}:`, imageError);
                    return { 
                        success: false, 
                        message: `⚠️ لا يمكن معالجة الصورة "${path.basename(file.path)}"، قد تكون تالفة أو بتنسيق غير مدعوم.`
                    };
                }
            }
            const pdfBytes = await pdfDoc.save();
            const outputPath = saveMode === 'choose'
                ? savePath
                : getUniqueOutputPath(path.dirname(files[0].path), 'converted_images', '.pdf');
                
            fs.writeFileSync(outputPath, pdfBytes);
            return { success: true, path: outputPath };
        }
    } catch (error) {
        return handleOperationError('convert-files', error, { files: files.map(f => f.path), convertMode });
    }
});

ipcMain.handle('merge-files', async (event, { files, saveMode, savePath }) => {
    try {
        if (!files || files.length === 0) {
            return { success: false, message: '⚠️ لم يتم تحديد أي ملفات للدمج.' };
        }

        // Validate all files before starting
        for (const file of files) {
            const sizeCheck = validateFileSize(file.path);
            if (!sizeCheck.valid) {
                return { success: false, message: sizeCheck.error, filePath: file.path };
            }
            
            const typeCheck = validateFileType(file.path, ['.pdf']);
            if (!typeCheck.valid) {
                return { success: false, message: typeCheck.error, filePath: file.path };
            }
        }

        const mergedPdf = await PDFDocument.create();

        for (const file of files) {
            try {
                const fileBuffer = fs.readFileSync(file.path);
                const pdfToMerge = await PDFDocument.load(fileBuffer, { ignoreEncryption: true });

                if (file.modifications && file.modifications.length > 0) {
                    const sourcePages = await mergedPdf.copyPages(pdfToMerge, pdfToMerge.getPageIndices());

                    for (const mod of file.modifications) {
                        const sourcePage = sourcePages[mod.originalIndex];
                        const newPage = mergedPdf.addPage(sourcePage);
                        newPage.setRotation(degrees(mod.rotation));
                    }
                } else {
                    const copiedPages = await mergedPdf.copyPages(pdfToMerge, pdfToMerge.getPageIndices());
                    copiedPages.forEach(page => {
                        if (file.rotation !== 0) {
                            const currentRotation = page.getRotation().angle;
                            page.setRotation(degrees(currentRotation + file.rotation));
                        }
                        mergedPdf.addPage(page);
                    });
                }

            } catch (addError) {
                logError('merge-files', addError, { filePath: file.path });
                console.error(`Error processing file ${file.path} for merging:`, addError);
                if (addError instanceof PDFInvalidPasswordError) {
                    return { 
                        success: false, 
                        message: `🔒 الملف "${path.basename(file.path)}" محمي بكلمة مرور.` 
                    };
                }
                return { 
                    success: false, 
                    message: `⚠️ لا يمكن معالجة الملف "${path.basename(file.path)}"، قد يكون تالفاً أو غير صالح.` 
                };
            }
        }

        const mergedPdfBytes = await mergedPdf.save();
        
        if (mergedPdfBytes.length === 0 || mergedPdf.getPageCount() === 0) {
            return { 
                success: false, 
                message: '❌ فشل الدمج، لم يتم العثور على صفحات صالحة للدمج.' 
            };
        }

        const outputPath = saveMode === 'choose'
            ? savePath
            : getUniqueOutputPath(path.dirname(files[0].path), 'merged', '.pdf');

        fs.writeFileSync(outputPath, mergedPdfBytes);
        return { success: true, path: outputPath };

    } catch (error) {
        return handleOperationError('merge-files', error, { files: files.map(f => f.path) });
    }
});

ipcMain.on('open-folder', (event, itemPath) => {
    try {
        const normalizedPath = path.normalize(itemPath);

        if (!fs.existsSync(normalizedPath)) {
            console.error(`Path does not exist: ${normalizedPath}`);
            dialog.showErrorBox('خطأ', `المسار المحدد غير موجود:
${normalizedPath}`);
            return;
        }

        if (fs.lstatSync(normalizedPath).isDirectory()) {
            shell.openPath(normalizedPath).catch(err => {
                console.error(`Electron shell.openPath failed: ${err}`);
                dialog.showErrorBox('خطأ في فتح المجلد', `لم يتمكن من فتح المجلد:
${normalizedPath}

${err.message}`);
            });
        } else {
            shell.showItemInFolder(normalizedPath);
        }
    } catch (error) {
        console.error(`Failed to open path: ${itemPath}`, error);
        dialog.showErrorBox('خطأ في فتح المسار', `لم يتمكن من فتح المسار:
${itemPath}

${error.message}`);
    }
});


ipcMain.handle('get-pdf-thumbnail', async (event, filePath) => {
    return new Promise((resolve) => {
        // Validate the file
        const sizeCheck = validateFileSize(filePath);
        if (!sizeCheck.valid) {
            resolve({ success: false, message: 'تالف' });
            return;
        }

        const binPath = app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, 'bin');
        const gsPath = path.join(binPath, 'gswin64c.exe');
        const tempOutputPath = path.join(os.tmpdir(), `thumb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`);
        
        // Track the temporary file
        TEMP_FILES.add(tempOutputPath);
        
        const command = `"${gsPath}" -sDEVICE=png16m -dFirstPage=1 -dLastPage=1 -r36 -o "${tempOutputPath}" "${filePath}"`;

        exec(command, { cwd: binPath, timeout: 30000 }, (error, stdout, stderr) => {
            if (error) {
                TEMP_FILES.delete(tempOutputPath);
                const result = handleGhostscriptError(error, stderr, { operation: 'thumbnail', filePath });
                resolve({ success: false, message: result.message.includes('🔒') ? 'محمي' : 'تالف' });
                return;
            }
            
            try {
                if (!fs.existsSync(tempOutputPath)) {
                    throw new Error('Thumbnail file was not created');
                }
                
                const imageBuffer = fs.readFileSync(tempOutputPath);
                const dataUrl = `data:image/png;base64,${imageBuffer.toString('base64')}`;
                
                // Clean up the temporary file
                fs.unlinkSync(tempOutputPath);
                TEMP_FILES.delete(tempOutputPath);
                
                resolve({ success: true, dataUrl: dataUrl });
            } catch (readError) {
                logError('get-pdf-thumbnail', readError, { filePath, tempOutputPath });
                
                // Attempt to clean up the temporary file
                try {
                    if (fs.existsSync(tempOutputPath)) {
                        fs.unlinkSync(tempOutputPath);
                    }
                } catch (cleanupError) {
                    console.error('Failed to cleanup thumbnail:', cleanupError);
                }
                TEMP_FILES.delete(tempOutputPath);
                
                resolve({ success: false, message: 'فشل' });
            }
        });
    });
});

ipcMain.handle('get-pdf-page-preview', async (event, filePath) => {
    return new Promise((resolve) => {
        const sizeCheck = validateFileSize(filePath);
        if (!sizeCheck.valid) {
            resolve({ success: false, message: sizeCheck.error });
            return;
        }

        const binPath = app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, 'bin');
        const gsPath = path.join(binPath, 'gswin64c.exe');
        const tempOutputPath = path.join(os.tmpdir(), `preview-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`);
        
        TEMP_FILES.add(tempOutputPath);
        
        const command = `"${gsPath}" -sDEVICE=png16m -dFirstPage=1 -dLastPage=1 -r150 -o "${tempOutputPath}" "${filePath}"`;

        exec(command, { cwd: binPath, timeout: 30000 }, (error, stdout, stderr) => {
            if (error) {
                TEMP_FILES.delete(tempOutputPath);
                const result = handleGhostscriptError(error, stderr, { operation: 'preview', filePath });
                resolve({ success: false, message: result.message });
                return;
            }
            
            try {
                if (!fs.existsSync(tempOutputPath)) {
                    throw new Error('Preview file was not created');
                }
                
                const imageBuffer = fs.readFileSync(tempOutputPath);
                const dataUrl = `data:image/png;base64,${imageBuffer.toString('base64')}`;
                fs.unlinkSync(tempOutputPath);
                TEMP_FILES.delete(tempOutputPath);
                resolve({ success: true, dataUrl: dataUrl });
            } catch (readError) {
                logError('get-pdf-page-preview', readError, { filePath, tempOutputPath });
                
                try {
                    if (fs.existsSync(tempOutputPath)) {
                        fs.unlinkSync(tempOutputPath);
                    }
                } catch (cleanupError) {
                    console.error('Failed to cleanup preview:', cleanupError);
                }
                TEMP_FILES.delete(tempOutputPath);
                
                resolve({ success: false, message: '❌ فشل في إنشاء معاينة للصفحة' });
            }
        });
    });
});

ipcMain.handle('get-pdf-page-previews', async (event, filePath) => {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        const pdfDoc = await PDFDocument.load(fileBuffer, { ignoreEncryption: true });
        const pageCount = pdfDoc.getPageCount();

        if (pageCount === 0) {
            return { success: true, previews: [] };
        }

        return new Promise((resolve) => {
            const binPath = app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, 'bin');
            const gsPath = path.join(binPath, 'gswin64c.exe');
            const tempFilePrefix = `preview-${Date.now()}`;
            const tempOutputPathPattern = path.join(os.tmpdir(), `${tempFilePrefix}-%d.png`);
            
            const command = `"${gsPath}" -sDEVICE=png16m -r72 -o "${tempOutputPathPattern}" "${filePath}"`;

            exec(command, { cwd: binPath }, (error, stdout, stderr) => {
                if (error) {
                    const result = handleGhostscriptError(error, stderr);
                    resolve({ success: false, message: result.message });
                    return;
                }

                try {
                    const dataUrls = [];
                    for (let i = 1; i <= pageCount; i++) {
                        const pagePath = tempOutputPathPattern.replace('%d', i);
                        if (fs.existsSync(pagePath)) {
                            const imageBuffer = fs.readFileSync(pagePath);
                            dataUrls.push(`data:image/png;base64,${imageBuffer.toString('base64')}`);
                            fs.unlinkSync(pagePath);
                        } else {
                            console.warn(`Could not find preview for page ${i} at ${pagePath}`);
                        }
                    }

                    if (dataUrls.length === 0 && pageCount > 0) {
                        resolve({ success: false, message: 'فشل Ghostscript في إنشاء المعاينات.' });
                    } else {
                        resolve({ success: true, previews: dataUrls });
                    }
                } catch (readError) {
                    console.error(`Failed to read preview files for ${filePath}:`, readError);
                    resolve({ success: false, message: 'فشل في قراءة ملفات المعاينة.' });
                }
            });
        });

    } catch (error) {
        console.error(`Could not get page previews for ${filePath}:`, error);
        if (error instanceof PDFInvalidPasswordError) {
            return { success: false, message: 'الملف محمي بكلمة مرور.' };
        }
        return { success: false, message: 'لا يمكن معالجة الملف، قد يكون تالفاً.' };
    }
});

ipcMain.handle('get-pdf-page-counts', async (event, filePaths) => {
    const counts = [];
    for (const filePath of filePaths) {
        try {
            const fileBuffer = fs.readFileSync(filePath);
            const pdfDoc = await PDFDocument.load(fileBuffer, { ignoreEncryption: true });
            counts.push({ path: filePath, pageCount: pdfDoc.getPageCount() });
        } catch (error) {
            console.error(`Could not count pages for ${filePath}:`, error);
            counts.push({ path: filePath, pageCount: 1 }); // Default to 1 on error
        }
    }
    return counts;
});

ipcMain.handle('get-pdf-page-details', async (event, filePath) => {
    try {
        const sizeCheck = validateFileSize(filePath);
        if (!sizeCheck.valid) {
            return { success: false, message: sizeCheck.error };
        }

        const fileBuffer = fs.readFileSync(filePath);
        const pdfDoc = await PDFDocument.load(fileBuffer, { ignoreEncryption: true });
        const details = pdfDoc.getPages().map((page, index) => {
            return {
                originalIndex: index,
                rotation: page.getRotation().angle,
            };
        });
        return { success: true, details };
    } catch (error) {
        logError('get-pdf-page-details', error, { filePath });
        console.error(`Could not get page details for ${filePath}:`, error);
        if (error instanceof PDFInvalidPasswordError) {
            return { success: false, message: '🔒 الملف محمي بكلمة مرور.' };
        }
        return { success: false, message: '⚠️ لا يمكن قراءة تفاصيل الصفحة، قد يكون الملف تالفاً.' };
    }
});

// Client-side error logging handler (privacy-enhanced)
ipcMain.handle('log-client-error', async (event, errorData) => {
    try {
        const timestamp = new Date().toISOString();
        
        // Always print to Console
        console.error(`[${timestamp}] [CLIENT ERROR]`, errorData.context, errorData.error?.message);
        
        // If logging is disabled, stop here
        if (!PRIVACY_SETTINGS.enableErrorLogging) {
            return { success: true };
        }
        
        // Remove sensitive information
        const sanitizedData = {
            context: errorData.context,
            error: {
                message: errorData.error?.message?.replace(/[\/\\][\w\-. ]+\.(pdf|png|jpg|jpeg)/gi, '[FILE]') || 'Unknown error',
                name: errorData.error?.name || 'Error'
            },
            // We do not log userAgent or any identifying information
        };
        
        const logEntry = {
            timestamp,
            source: 'renderer',
            ...sanitizedData
        };
        
        const logLine = `\n[${timestamp}] [CLIENT ERROR]\n${JSON.stringify(logEntry, null, 2)}\n${'='.repeat(80)}\n`;
        fs.appendFileSync(LOG_FILE, logLine, 'utf8');
        
        return { success: true };
    } catch (error) {
        console.error('[CRITICAL] Failed to log client error:', error);
        return { success: false };
    }
});

// Securely handle opening external links
ipcMain.handle('open-external-link', async (event, url) => {
    try {
        // Verify that the link is safe
        const validProtocols = ['http://', 'https://'];
        const isValidUrl = validProtocols.some(protocol => url.startsWith(protocol));
        
        if (!isValidUrl) {
            console.error('Invalid URL protocol:', url);
            return { success: false, error: 'Invalid URL protocol' };
        }
        
        // Open the link in the default browser
        await shell.openExternal(url);
        console.log('Opened external link:', url);
        return { success: true };
    } catch (error) {
        console.error('Failed to open external link:', error);
        return { success: false, error: error.message };
    }
});

// IPC handler to get the app version
ipcMain.handle('get-app-version', () => app.getVersion());
