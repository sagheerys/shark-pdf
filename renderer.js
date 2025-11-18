// === Translation System ===
// Variable to store the current language
let currentLanguage = 'ar';

// Function to load language settings from the main process
async function loadLanguageSettings() {
    try {
        const settings = await window.electronAPI.getLanguageSettings();
        if (settings && settings.language) {
            currentLanguage = settings.language;
            // Also save to localStorage for compatibility with existing code
            localStorage.setItem('appLanguage', settings.language);
            console.log('تم تحميل إعدادات اللغة:', settings.language);
            return settings.language;
        }
    } catch (error) {
        console.log('خطأ في تحميل إعدادات اللغة:', error.message);
    }
    
    // Fallback to local settings if loading fails
    const savedLang = localStorage.getItem('appLanguage') || 'ar';
    currentLanguage = savedLang;
    return savedLang;
}

// Function to get the current language
function getCurrentLanguage() {
    return currentLanguage;
}

// Set language function (updated to save to the system)
async function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('appLanguage', lang);
    
    // Save to system settings
    try {
        await window.electronAPI.saveLanguageSettings(lang);
    } catch (error) {
        console.error('خطأ في حفظ إعدادات اللغة:', error.message);
    }
}

// Function to get the translated text
function t(key) {
    const lang = getCurrentLanguage();
    const translations = window.translations || {};
    const translation = (translations[lang] && translations[lang][key]) || (translations['ar'] && translations['ar'][key]) || key;
    return translation;
}

function openFileLocation(path) {
    window.ipcRenderer.send('open-folder', path);
}

// Global error handling system (privacy-enhanced)
async function logClientError(context, error, additionalInfo = {}) {
    try {
        // Local printing in Console
        console.error(`[${context}]`, error.message || error);
        
        // Remove any sensitive information from additionalInfo
        const sanitizedInfo = {
            fileCount: additionalInfo.fileCount,
            toolName: additionalInfo.toolName,
            operation: additionalInfo.operation,
            // No filenames, no paths
        };
        
        await window.electronAPI.logError({
            context,
            error: {
                message: (error.message || String(error)).replace(/[\/\\][\w\-. ]+\.(pdf|png|jpg|jpeg)/gi, '[FILE]'),
                name: error.name || 'Error',
                // No stack trace for privacy
            },
            ...sanitizedInfo,
            // No userAgent, no timestamp (added on the server-side)
        });
    } catch (logError) {
        console.error('[CRITICAL] Failed to log error:', logError);
    }
}

// Global handler for uncaught JavaScript errors
window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error);
    logClientError('uncaught-error', event.error, {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
    });
});

// Handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    logClientError('unhandled-rejection', event.reason || new Error('Unknown rejection'));
});

// Function to display user-friendly error messages
function showUserError(message, isError = true, duration = 5000) {
    const statusArea = document.querySelector('[id$="-status-area"]:not(.hidden)');
    if (!statusArea) return;
    
    const alertClass = isError 
        ? 'bg-red-50 text-red-800 border-red-200' 
        : 'bg-blue-50 text-blue-800 border-blue-200';
    
    const icon = isError ? '❌' : 'ℹ️';
    
    statusArea.innerHTML = `
        <div class="${alertClass} p-3 rounded-lg border transition-opacity duration-300">
            <p class="font-semibold flex items-center gap-2">
                <span>${icon}</span>
                <span>${message}</span>
            </p>
        </div>
    `;
    
    setTimeout(() => {
        const alertDiv = statusArea.querySelector('div');
        if (alertDiv) {
            alertDiv.style.opacity = '0';
            setTimeout(() => {
                if (statusArea.contains(alertDiv)) {
                    statusArea.innerHTML = '';
                }
            }, 300);
        }
    }, duration);
}

document.addEventListener('DOMContentLoaded', () => {
    // --- What's New Modal Logic ---
    const whatsNewModalOverlay = document.getElementById('whats-new-modal-overlay');
    const closeWhatsNewBtn = document.getElementById('close-whats-new-modal-btn');
    const understandWhatsNewBtn = document.getElementById('understand-whats-new-btn');
    const whatsNewVersionSpan = document.getElementById('whats-new-version');
    const whatsNewHeader = document.getElementById('whats-new-header');

    const checkVersionAndShowWhatsNew = async () => {
        try {
            const currentVersion = await window.electronAPI.getAppVersion();
            const lastSeenVersion = localStorage.getItem('lastSeenVersion');

            if (whatsNewHeader) whatsNewHeader.textContent = t('whatsNewHeader').replace('{version}', currentVersion);

            if (lastSeenVersion && lastSeenVersion !== currentVersion) {
                // This is an update, show the modal.
                whatsNewModalOverlay.classList.remove('hidden');
                whatsNewModalOverlay.classList.add('active');
            } else if (!lastSeenVersion) {
                // This is a fresh install, don't show the modal, just save the version.
                localStorage.setItem('lastSeenVersion', currentVersion);
            }

            const closeAndSaveVersion = () => {
                whatsNewModalOverlay.classList.add('hidden');
                whatsNewModalOverlay.classList.remove('active');
                localStorage.setItem('lastSeenVersion', currentVersion);
            };

            closeWhatsNewBtn.addEventListener('click', closeAndSaveVersion);
            understandWhatsNewBtn.addEventListener('click', closeAndSaveVersion);
        } catch (error) {
            console.error("Failed to check app version:", error);
        }
    };

    const navLinks = document.querySelectorAll('.nav-link');
    const panels = document.querySelectorAll('.tool-panel');

    // === Window Size Control Functions ===
    let isCompactMode = false;

    // === App Settings ===
    let appSettings = {
        windowSizeMode: 'large',
        defaultQuality: 'medium',
        language: 'ar'
    };

    // Function to load settings
    async function loadSettings() {
        const saved = localStorage.getItem('appSettings');
        if (saved) {
            try {
                appSettings = { ...appSettings, ...JSON.parse(saved) };
            } catch (e) {
                console.error('Error loading settings:', e);
            }
        }
        
        // Load language from the new system
        const language = await loadLanguageSettings();
        appSettings.language = language;
        
        // Apply the updated language
        applyLanguage(language);
    }

    // Function to save settings
    function saveSettings() {
        localStorage.setItem('appSettings', JSON.stringify(appSettings));
    }

    // Load settings on app start (async)
    loadSettings().catch(console.error);

    // Function to initialize compact mode
    function initializeCompactMode() {
        const savedMode = appSettings.windowSizeMode;
        if (savedMode === 'compact') {
            isCompactMode = true;
            document.body.classList.add('compact-mode');
            window.ipcRenderer.send('resize-window', 'compact');
        } else {
            isCompactMode = false;
            document.body.classList.remove('compact-mode');
        }
    }

    // Restore the saved state
    initializeCompactMode();

    // Function to toggle compact mode (for future use if needed)
    function toggleCompactMode() {
        isCompactMode = !isCompactMode;
        
        // Apply/remove compact mode from body
        document.body.classList.toggle('compact-mode', isCompactMode);
        
        // Save the state
        const mode = isCompactMode ? 'compact' : 'large';
        appSettings.windowSizeMode = mode;
        saveSettings();
        window.ipcRenderer.send('resize-window', mode);
        
        return isCompactMode;
    }

    // === Language and Translation Functions ===
    function applyLanguage(lang) {
        // Update the saved language
        setLanguage(lang);
        
        // Update the language in HTML
        const html = document.documentElement;
        html.setAttribute('lang', lang);
        html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        
        // Update the page title
        document.title = t('appTitle');
        
        // Update all elements with data-i18n
        const elements = document.querySelectorAll('[data-i18n]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = t(key);
            
            // Update text based on element type
            if (element.tagName === 'INPUT' && (element.type === 'button' || element.type === 'submit')) {
                element.value = translation;
            } else if (element.tagName === 'OPTION') {
                element.textContent = translation;
            } else {
                element.textContent = translation;
            }
        });
        
        // Update the title attribute for elements with data-i18n-title
        const elementsWithTitle = document.querySelectorAll('[data-i18n-title]');
        elementsWithTitle.forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const translation = t(key);
            element.setAttribute('title', translation);
        });
        
        // Update tool titles and dynamic texts
        updateDynamicTexts();
        
        // Update compression quality label if it exists
        if (window.updateCompressionLabel) {
            window.updateCompressionLabel();
        }
    }
    
    function updateDynamicTexts() {
        // Since most texts now have data-i18n, we only need to update texts that don't
        // or texts that are added dynamically after the page loads
    }

    function getBasename(filePath) {
        if (!filePath) return '';
        return filePath.split(/[\\/]/).pop();
    }

    const setActiveTab = (targetId) => {
        // Hide all external headers first to prevent them from showing during navigation
        document.querySelectorAll('[id$="-process-header"]').forEach(h => h.classList.add('hidden'));

        panels.forEach(panel => {
            const isActive = `#${panel.id}` === targetId;
            panel.classList.toggle('active', isActive);

            if (isActive) {
                // When a tab is activated, check its state and show the correct header
                const processView = panel.querySelector('[id$="-process-view"]');
                const uploadAreaHeader = panel.querySelector('.text-center'); // The large header with description
                const toolName = panel.id.replace('-tool', '');
                const processHeader = document.getElementById(`${toolName}-process-header`);

                // If the file interface is visible (files have been added)
                if (processView && !processView.classList.contains('hidden')) {
                    if (uploadAreaHeader) uploadAreaHeader.classList.add('hidden');
                    if (processHeader) processHeader.classList.remove('hidden');
                } else { // If the initial interface (without files) is visible
                    if (uploadAreaHeader) uploadAreaHeader.classList.remove('hidden');
                    if (processHeader) processHeader.classList.add('hidden');
                }
            }
        });

        navLinks.forEach(l => l.classList.toggle('active', l.dataset.target === targetId));
    };
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            setActiveTab(link.dataset.target);
        });
    });
    
    if (navLinks.length > 0) {
        setActiveTab(navLinks[0].dataset.target);
    }
    
    const setupTool = (config) => {
        const toolName = config.toolName;
        const input = document.getElementById(config.inputId);
        const uploadAreaContainer = document.getElementById(config.uploadAreaId);
        const processView = document.getElementById(config.processViewId);
        const fileList = document.getElementById(config.fileListId);
        const actionBtn = document.getElementById(config.actionBtnId);
        const statusArea = document.getElementById(config.statusAreaId);
        const panel = actionBtn.closest('.tool-panel');
        const uploadAreaHeader = panel.querySelector('.text-center');
        const clearBtn = panel.querySelector('.clear-btn');
        const progressBarContainer = panel.querySelector('.progress-bar-container');
        const progressBar = progressBarContainer ? progressBarContainer.querySelector('.progress-bar') : null;
        const fileCountSpan = document.getElementById(config.fileCountId);
        const progressCounter = (config.isCompressor || config.isConverter) ? document.getElementById(`${toolName}-progress-counter`) : null;
        const toolSubtitle = panel.querySelector('.tool-subtitle');
        const processHeader = document.getElementById(`${toolName}-process-header`);

        let chosenSavePath = null;
        const saveOptionRadios = document.querySelectorAll(`input[name="save-option-${toolName}"]`);
        const savePathDisplay = document.getElementById(`save-path-display-${toolName}`);
        const saveSameRadio = document.querySelector(`input[name="save-option-${toolName}"][value="same"]`);
        const saveChooseRadio = document.querySelector(`input[name="save-option-${toolName}"][value="choose"]`);

        if (config.isConverter || config.isMerger) {
            const listViewBtn = document.getElementById(`${toolName}-list-view-btn`);
            const gridViewBtn = document.getElementById(`${toolName}-grid-view-btn`);

            const updateFilenames = (isGridView) => {
                fileList.querySelectorAll('.file-name-size').forEach(span => {
                    const fullName = span.dataset.fullName;
                    if (isGridView && fullName.length > 30) {
                        span.textContent = `${fullName.substring(0, 15)}...${fullName.substring(fullName.length - 10)}`;
                    } else {
                        span.textContent = fullName;
                    }
                });
            };

            listViewBtn.addEventListener('click', () => {
                fileList.classList.remove('grid-view');
                listViewBtn.classList.add('active');
                gridViewBtn.classList.remove('active');
                updateFilenames(false);
            });

            gridViewBtn.addEventListener('click', () => {
                fileList.classList.add('grid-view');
                gridViewBtn.classList.add('active');
                listViewBtn.classList.remove('active');
                updateFilenames(true);
            });
            
            // Handler for sorting files by name
            const sortBtn = document.getElementById(`${toolName}-sort-btn`);
            if (sortBtn) {
                sortBtn.addEventListener('click', () => {
                    filesData.sort((a, b) => {
                        const nameA = a.file.name.toLowerCase();
                        const nameB = b.file.name.toLowerCase();
                        return nameA.localeCompare(nameB);
                    });
                    renderFileList();
                });
            }
        }

        const addMoreBtn = document.getElementById(`${toolName}-add-more-btn`);
        if (addMoreBtn) {
            addMoreBtn.addEventListener('click', () => {
                input.click();
            });
        }

        let filesData = [];

        const updateFileCount = () => {
            if (fileCountSpan) fileCountSpan.textContent = filesData.length;
        };

        const resetUI = () => {
            filesData = [];
            fileList.innerHTML = '';
            input.value = null;
            actionBtn.disabled = true;
            statusArea.innerHTML = '';
            if (uploadAreaHeader) uploadAreaHeader.classList.remove('hidden');
            if (toolSubtitle) toolSubtitle.classList.remove('hidden');
            if (processHeader) processHeader.classList.add('hidden');
            if (progressBarContainer) {
                progressBarContainer.classList.add('hidden');
                if(progressBar) progressBar.style.width = '0%';
            }
            if (progressCounter) progressCounter.classList.add('hidden');
            
            chosenSavePath = null;
            if(savePathDisplay) {
                savePathDisplay.textContent = '';
                savePathDisplay.title = '';
            }
            if(saveSameRadio) saveSameRadio.checked = true;

            uploadAreaContainer.classList.remove('hidden');
            processView.classList.add('hidden');
            updateFileCount();
        };

        clearBtn.addEventListener('click', resetUI);
        
        if (config.isCompressor) {
            const levelSlider = document.getElementById('compression-level-slider');
            const levelLabel = document.getElementById('compression-level-label');
            const qualityMap = {'small': '1', 'medium': '2', 'large': '3'};
            
            // Apply default quality from settings
            if (appSettings.defaultQuality && qualityMap[appSettings.defaultQuality]) {
                levelSlider.value = qualityMap[appSettings.defaultQuality];
            }
            
            const updateLabel = () => { 
                const levelMap = {'1': t('lowForScreen'),'2': t('mediumForBooks'),'3': t('highForPrint')};
                levelLabel.textContent = levelMap[levelSlider.value]; 
            };
            levelSlider.addEventListener('input', updateLabel);
            updateLabel();
            
            // Update the label when the language changes
            window.updateCompressionLabel = updateLabel;
        }
        
        const showTemporaryStatus = (message, isError = true) => {
            const alertClass = isError ? 'bg-red-100 text-red-800 border-red-200' : 'bg-blue-100 text-blue-800 border-blue-200';
            statusArea.innerHTML = `<div class="${alertClass} p-3 rounded-lg text-center border transition-opacity duration-300"><p class="font-semibold">${message}</p></div>`;
            setTimeout(() => {
                const alertDiv = statusArea.querySelector('div');
                if (alertDiv) {
                    alertDiv.style.opacity = '0';
                    setTimeout(() => { if (statusArea.contains(alertDiv)) statusArea.innerHTML = ''; }, 300);
                }
            }, 4000);
        };
        
        const handleSaveOptionChange = async (event) => {
            if (event.target.value === 'choose') {
                const isCompressorIndividual = config.isCompressor && document.querySelector('input[name="compress-mode"]:checked').value === 'individual';
                const isConverterIndividual = config.isConverter && document.querySelector('input[name="convert-mode"]:checked').value === 'individual';
                const isIndividualMode = isCompressorIndividual || isConverterIndividual;
                let result;

                if (isIndividualMode) {
                    result = await window.electronAPI.showSaveDialog({ title: 'اختر مجلد لحفظ الملفات', buttonLabel: 'اختر مجلد', properties: ['openDirectory', 'createDirectory'] });
                    chosenSavePath = (!result.canceled && result.filePaths.length > 0) ? result.filePaths[0] : null;
                } else {
                    const defaultFileName = filesData.length > 0 ? `${toolName}_${filesData[0].file.name.split('.')[0]}.pdf` : `${toolName}.pdf`;
                    result = await window.electronAPI.showSaveDialog({ title: 'اختر مكان حفظ الملف', defaultPath: defaultFileName, filters: [{ name: 'PDF Documents', extensions: ['pdf'] }] });
                    chosenSavePath = (!result.canceled && result.filePath) ? result.filePath : null;
                }

                if (chosenSavePath) {
                    savePathDisplay.textContent = getBasename(chosenSavePath);
                    savePathDisplay.title = chosenSavePath;
                } else {
                    // If the user cancels the selection, revert to "same folder"
                    saveSameRadio.checked = true;
                    chosenSavePath = null;
                    savePathDisplay.textContent = '';
                    savePathDisplay.title = '';
                }
            } else {
                chosenSavePath = null;
                savePathDisplay.textContent = '';
                savePathDisplay.title = '';
            }
        };

        saveOptionRadios.forEach(radio => {
            radio.addEventListener('change', handleSaveOptionChange);
        });
        
        const renderFileList = async () => {
            fileList.innerHTML = `<div class="text-center p-4 text-gray-500">${t('loadingFiles')}</div>`;
            const isGridView = fileList.classList.contains('grid-view');

            const fileItemsHtml = await Promise.all(filesData.map(async (fileData, index) => {
                const file = fileData.file;
                const fullName = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
                let displayName = fullName;

                if (isGridView && (config.isConverter || config.isMerger) && fullName.length > 30) {
                    displayName = `${fullName.substring(0, 15)}...${fullName.substring(fullName.length - 10)}`;
                }

                const fileIconHtml = config.isCompressor ?
                    `<svg class="w-5 h-5 flex-shrink-0 text-gray-500" fill="currentColor" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 318.188 318.188" xml:space="preserve"><g><g><g><path d="M283.149,52.722L232.625,2.197C231.218,0.79,229.311,0,227.321,0H40.342c-4.142,0-7.5,3.358-7.5,7.5v303.188 c0,4.142,3.358,7.5,7.5,7.5h237.504c4.143,0,7.5-3.358,7.5-7.5V58.025C285.346,56.036,284.556,54.129,283.149,52.722z M234.821,25.607l24.918,24.919h-24.918V25.607z M47.842,15h171.98v10.263H47.842V15z M270.346,303.188H47.842V40.263h171.98 v17.763c0,4.142,3.357,7.5,7.5,7.5h43.024V303.188z"/><path d="M201.704,147.048c-3.615-0.024-7.177,0.154-10.693,0.354c-1.296,0.087-2.579,0.199-3.861,0.31 c-1.314-1.36-2.584-2.765-3.813-4.202c-7.82-9.257-14.134-19.755-19.279-30.664c1.366-5.271,2.459-10.772,3.119-16.485 c1.205-10.427,1.619-22.31-2.288-32.251c-1.349-3.431-4.946-7.608-9.096-5.528c-4.771,2.392-6.113,9.169-6.502,13.973 c-0.313,3.883-0.094,7.776,0.558,11.594c0.664,3.844,1.733,7.494,2.897,11.139c1.086,3.342,2.283,6.658,3.588,9.943 c-0.828,2.586-1.707,5.127-2.63,7.603c-2.152,5.643-4.479,11.004-6.717,16.161c-1.18,2.557-2.335,5.06-3.465,7.507 c-3.576,7.855-7.458,15.566-11.814,23.02c-10.163,3.585-19.283,7.741-26.857,12.625c-4.063,2.625-7.652,5.476-10.641,8.603 c-2.822,2.952-5.69,6.783-5.941,11.024c-0.141,2.394,0.807,4.717,2.768,6.137c2.697,2.015,6.271,1.881,9.4,1.225 c10.25-2.15,18.121-10.961,24.824-18.387c4.617-5.115,9.872-11.61,15.369-19.465c0.012-0.018,0.024-0.036,0.037-0.054 c9.428-2.923,19.689-5.391,30.579-7.205c4.975-0.825,10.082-1.5,15.291-1.974c3.663,3.431,7.621,6.555,11.939,9.164 c3.363,2.069,6.94,3.816,10.684,5.119c3.786,1.237,7.595,2.247,11.528,2.886c1.986,0.284,4.017,0.413,6.092,0.335 c4.631-0.175,11.278-1.951,11.714-7.57c0.134-1.721-0.237-3.229-0.98-4.551c-3.643-6.493-16.231-8.533-22.006-9.451 C210.955,147.26,206.308,147.044,201.704,147.048z M126.644,167.745c-2.169,3.36-4.261,6.382-6.232,9.041 c-4.827,6.568-10.34,14.369-18.322,17.286c-1.516,0.554-3.512,1.126-5.616,1.002c-1.874-0.11-3.722-0.936-3.637-3.065 c0.042-1.114,0.587-2.535,1.423-3.931c0.915-1.531,2.048-2.935,3.275-4.226c2.629-2.762,5.953-5.439,9.777-7.918 c5.865-3.805,12.867-7.23,20.672-10.286C127.535,166.358,127.087,167.064,126.644,167.745z M153.866,83.485 c-0.602-3.514-0.693-7.077-0.323-10.503c0.184-1.713,0.533-3.385,1.038-4.952c0.428-1.33,1.352-4.576,2.826-4.993 c2.43-0.688,3.177,4.529,3.452,6.005c1.566,8.396,0.186,17.733-1.693,25.969c-0.299,1.31-0.632,2.599-0.973,3.883 c-0.582-1.601-1.137-3.207-1.648-4.821C155.445,90.548,154.439,86.982,153.866,83.485z M170.549,149.765 c-9.13,1.48-17.815,3.419-25.979,5.708c0.983-0.275,5.475-8.788,6.477-10.555c4.721-8.315,8.583-17.042,11.358-26.197 c4.9,9.691,10.847,18.962,18.153,27.214c0.673,0.749,1.357,1.489,2.053,2.22C178.517,148.596,174.488,149.133,170.549,149.765z M232.293,161.459c-0.334,1.805-4.189,2.837-5.988,3.121c-5.316,0.836-10.94,0.167-16.028-1.542 c-3.491-1.172-6.858-2.768-10.057-4.688c-3.18-1.921-6.155-4.181-8.936-6.673c3.429-0.206,6.9-0.341,10.388-0.275 c3.488,0.035,7.003,0.211,10.475,0.664c6.511,0.726,13.807,2.961,18.932,7.186C232.088,160.085,232.41,160.821,232.293,161.459z"/><path d="M158.594,233.392h-16.606v47.979h15.523c7.985,0,14.183-2.166,18.591-6.498c4.408-4.332,6.613-10.501,6.613-18.509 c0-7.438-2.096-13.127-6.285-17.065C172.24,235.361,166.295,233.392,158.594,233.392z M166.503,267.309 c-1.838,2.287-4.726,3.43-8.664,3.43h-2.888v-26.877h3.773c3.545,0,6.187,1.061,7.926,3.183c1.739,2.123,2.609,5.382,2.609,9.78 C169.26,261.528,168.341,265.023,166.503,267.309z"/><path d="M129.78,237.363c-3.041-2.647-7.592-3.971-13.652-3.971H99.522v47.979h12.963v-15.917h3.643 c5.819,0,10.309-1.46,13.472-4.381c3.161-2.92,4.742-7.061,4.742-12.421C134.341,243.773,132.821,240.01,129.78,237.363z M119.492,253.247c-1.149,1.094-2.697,1.641-4.644,1.641h-2.363v-11.026h3.348c3.588,0,5.382,1.619,5.382,4.857 C121.214,250.643,120.64,252.153,119.492,253.247z"/><polygon points="191.314,281.371 204.08,281.371 204.08,263.354 218.454,263.354 218.454,252.951 204.08,252.951 204.08,243.795 219.669,243.795 219.669,233.392 191.314,233.392"/></g></g></g></svg>` :
                    '';

                let previewHtml = '';
                if (config.isMerger || config.isConverter) {
                    let previewContainerClass = "w-16 h-16 flex-shrink-0 bg-gray-100 rounded-md pointer-events-none relative";
                    
                    let dataUrl;
                    if (config.isMerger) {
                        const result = await window.electronAPI.getPdfThumbnail(file.path);
                        if (result.success) dataUrl = result.dataUrl;
                        else previewHtml = `<div class="w-full h-full flex items-center justify-center bg-gray-100 rounded-md text-xs text-red-500 p-1 text-center">${result.message}</div>`;
                    } else {
                        dataUrl = await new Promise(resolve => {
                            const reader = new FileReader();
                            reader.onload = e => resolve(e.target.result);
                            reader.readAsDataURL(file);
                        });
                    }
                    if (dataUrl) previewHtml = `<img src="${dataUrl}" class="w-full h-full object-contain rounded-md" alt="Preview">`;
                    
                    const badgeHtml = (config.isMerger && fileData.pageCount > 1) 
                        ? `<span class="multi-page-badge">${fileData.pageCount}</span>` 
                        : '';

                    previewHtml = `<div class="${previewContainerClass}">
                        <div class="w-full h-full" style="transform: rotate(${fileData.rotation}deg);">${previewHtml}</div>
                        ${badgeHtml}
                    </div>`;
                }
                
                let actionsHtml = '';
                if (config.isConverter || config.isMerger) {
                    actionsHtml = `
                        <div class="actions-container flex items-center gap-1">
                            <button class="rotate-btn p-1 text-gray-500 hover:text-blue-600 transition-colors" title="Rotate and Edit">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                            </button>
                            <button class="remove-file-btn text-xl text-red-500 hover:text-red-700 px-2">&times;</button>
                        </div>`;
                } else {
                    actionsHtml = `
                        <div class="actions-container flex items-center gap-1">
                             <button class="remove-file-btn text-xl text-red-500 hover:text-red-700 px-2">&times;</button>
                        </div>`;
                }

                const contentHtml = (config.isMerger || config.isConverter) ? `
                    ${previewHtml}
                    <span class="file-name-size flex-grow text-sm text-gray-700 truncate pointer-events-none" data-full-name="${fullName}">${displayName}</span>
                ` : `
                    <span class="file-name-size flex-grow text-sm text-gray-700 truncate pointer-events-none">${displayName}</span>
                `;

                return `
                    <li class="relative group bg-white p-2 rounded-lg flex items-center gap-3 cursor-grab border border-gray-200" draggable="true" data-file-path="${file.path}" data-id="${index}">
                        <svg xmlns="http://www.w3.org/2000/svg" class="drag-handle w-5 h-5 text-gray-400 pointer-events-none flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        ${fileIconHtml}
                        ${contentHtml}
                        ${actionsHtml}
                    </li>`;
            }));
            fileList.innerHTML = fileItemsHtml.join('');
        };

        const handleFiles = config.isMerger ? async (files) => {
            const allowedTypes = config.allowedTypes || [];
            const newFiles = Array.from(files).filter(file => {
                const extension = `.${file.name.split('.').pop().toLowerCase()}`;
                return allowedTypes.includes(extension) && !filesData.some(fd => fd.file.path === file.path);
            });

            if (newFiles.length === 0) {
                if(files.length > 0) showTemporaryStatus(t('duplicatesIgnored'), false);
                if (filesData.length === 0) resetUI();
                return;
            }

            const newFilePaths = newFiles.map(f => f.path);
            const countsResult = await window.electronAPI.getPdfPageCounts(newFilePaths);
            const countMap = new Map(countsResult.map(c => [c.path, c.pageCount]));

            filesData.push(...newFiles.map(file => ({
                file, 
                rotation: 0, 
                pageCount: countMap.get(file.path) || 1,
                pageModifications: null
            })));
            
            if (uploadAreaHeader) uploadAreaHeader.classList.add('hidden');
            uploadAreaContainer.classList.add('hidden');
            processView.classList.remove('hidden');
            actionBtn.disabled = false;
            if (toolSubtitle) toolSubtitle.classList.add('hidden');
            if (processHeader) processHeader.classList.remove('hidden');
            updateFileCount();
            await renderFileList();
        } : async (files) => {
                const allowedTypes = config.allowedTypes || [];
                const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB
                
                const newFiles = Array.from(files).filter(file => {
                    const extension = `.${file.name.split('.').pop().toLowerCase()}`;
                    const isDuplicate = filesData.some(fd => fd.file.path === file.path);
                    
                    // Check file type
                    if (!allowedTypes.includes(extension)) {
                        showTemporaryStatus(`⚠️ نوع الملف "${file.name}" غير مدعوم. الأنواع المسموحة: ${allowedTypes.join(', ')}`, true);
                        return false;
                    }
                    
                    // Check file size
                    if (file.size > MAX_FILE_SIZE) {
                        showTemporaryStatus(`⚠️ الملف "${file.name}" كبير جداً (${(file.size / 1024 / 1024).toFixed(2)} MB). الحد الأقصى: 500 MB`, true);
                        return false;
                    }
                    
                    if (file.size === 0) {
                        showTemporaryStatus(`⚠️ الملف "${file.name}" فارغ أو تالف`, true);
                        return false;
                    }
                    
                    return !isDuplicate;
                });

                if (files.length > newFiles.length && filesData.length > 0) {
                    const skipped = files.length - newFiles.length;
                    showTemporaryStatus(`ℹ️ ${t('filesIgnored')} ${skipped} ${t('ofFiles')}`, false);
                }

                filesData.push(...newFiles.map(file => ({ file, rotation: 0 })));
                
                if (filesData.length === 0) {
                    if(uploadAreaContainer.classList.contains('hidden')) resetUI();
                    return;
                }

                if (uploadAreaHeader) uploadAreaHeader.classList.add('hidden');
                uploadAreaContainer.classList.add('hidden');
                processView.classList.remove('hidden');
                actionBtn.disabled = false;
                if (toolSubtitle) toolSubtitle.classList.add('hidden');
                if (processHeader) processHeader.classList.remove('hidden');

                updateFileCount();
                await renderFileList();
            };
        
        input.addEventListener('change', (e) => handleFiles(e.target.files));

        const dropZone = uploadAreaContainer.querySelector('.drop-zone');
        if (dropZone) {
            dropZone.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); dropZone.classList.add('border-blue-500', 'bg-blue-50'); });
            dropZone.addEventListener('dragleave', (e) => { e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('border-blue-500', 'bg-blue-50'); });
            dropZone.addEventListener('drop', (e) => {
                e.preventDefault(); e.stopPropagation();
                dropZone.classList.remove('border-blue-500', 'bg-blue-50');
                handleFiles(e.dataTransfer.files);
            });
        }
        
        let draggingItem = null;
        fileList.addEventListener('dragstart', e => {
            if (e.target.tagName === 'LI' || e.target.closest('li')) {
                draggingItem = e.target.closest('li');
                document.documentElement.classList.add('grabbing');
                setTimeout(() => draggingItem.classList.add('opacity-50'), 0);
            }
        });
        fileList.addEventListener('dragend', () => {
            if(draggingItem) {
                document.documentElement.classList.remove('grabbing');
                draggingItem.classList.remove('opacity-50');
                draggingItem = null;
            }
        });
        fileList.addEventListener('dragover', e => {
            e.preventDefault();
            const isGridView = fileList.classList.contains('grid-view');
            const afterElement = getDragAfterElement(fileList, e.clientX, e.clientY, isGridView);
            if (draggingItem) {
                if (afterElement == null) fileList.appendChild(draggingItem);
                else fileList.insertBefore(draggingItem, afterElement);
                
                // Update filesData to match the new order
                const newOrder = [];
                fileList.querySelectorAll('li').forEach(li => {
                    const filePath = li.dataset.filePath;
                    const fileData = filesData.find(f => f.file.path === filePath);
                    if (fileData) newOrder.push(fileData);
                });
                filesData = newOrder;
            }
        });
        
        function getDragAfterElement(container, x, y, isGridView) {
            const draggableElements = [...container.querySelectorAll('li:not(.opacity-50)')];
            
            if (isGridView) {
                // For grid view: use both X and Y
                return draggableElements.reduce((closest, child) => {
                    const box = child.getBoundingClientRect();
                    const centerX = x - box.left - box.width / 2;
                    const centerY = y - box.top - box.height / 2;
                    const distance = Math.sqrt(centerX * centerX + centerY * centerY);
                    
                    if (distance < (closest.distance || Infinity)) {
                        return { distance, element: child };
                    }
                    return closest;
                }, { distance: Infinity }).element;
            } else {
                // For list view: use Y only
                return draggableElements.reduce((closest, child) => {
                    const box = child.getBoundingClientRect();
                    const offset = y - box.top - box.height / 2;
                    if (offset < 0 && offset > closest.offset) return { offset, element: child };
                    else return closest;
                }, { offset: Number.NEGATIVE_INFINITY }).element;
            }
        }
        
        fileList.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.remove-file-btn');
            const rotateBtn = e.target.closest('.rotate-btn');

            if (removeBtn) {
                const itemToRemove = removeBtn.closest('li');
                const pathToRemove = itemToRemove.dataset.filePath;
                filesData = filesData.filter(f => f.file.path !== pathToRemove);
                itemToRemove.remove();
                updateFileCount();
                if (filesData.length === 0) resetUI();
            } else if (rotateBtn) {
                const itemToEdit = rotateBtn.closest('li');
                const pathToEdit = itemToEdit.dataset.filePath;
                const fileData = filesData.find(f => f.file.path === pathToEdit);
                if (fileData) openEditModal(fileData, toolName);
            }
        });

        actionBtn.addEventListener('click', async () => {
            actionBtn.disabled = true;
            clearBtn.disabled = true;

            const saveMode = document.querySelector(`input[name="save-option-${toolName}"]:checked`).value;
            if (saveMode === 'choose' && !chosenSavePath) {
                showTemporaryStatus('الرجاء اختيار مكان الحفظ أولاً.');
                actionBtn.disabled = false;
                clearBtn.disabled = false;
                return;
            }
            
            if(progressBar) progressBar.style.width = '0%';
            if(progressCounter) {
                progressCounter.classList.add('hidden');
                progressCounter.textContent = '';
            }

            statusArea.innerHTML = `<div class="flex items-center justify-center gap-3 text-blue-600 text-lg"><div class="loader"></div><p>${t('processing')}</p></div>`;
            if(progressBarContainer) progressBarContainer.classList.remove('hidden');
            
            let compressMode = 'merged';

            try {
                let result;
                // This part sends the correct data structure
                const orderedFiles = Array.from(fileList.querySelectorAll('li')).map(li => {
                    const path = li.dataset.filePath;
                    const fileData = filesData.find(f => f.file.path === path);
                    return { 
                        path: path, 
                        rotation: fileData ? fileData.rotation : 0, // Used for thumbnail, backend uses modifications
                        modifications: fileData ? fileData.pageModifications : null // Send the detailed modifications
                    };
                });
                
                const saveConfig = { saveMode, savePath: chosenSavePath };

                if (config.isCompressor) {
                    compressMode = document.querySelector('input[name="compress-mode"]:checked').value;
                    const isIndividual = compressMode === 'individual';
                    
                    if(progressBar) progressBar.style.width = isIndividual ? '0%' : '50%';
                    if (isIndividual) {
                        progressCounter.textContent = `0 / ${orderedFiles.length}`;
                        progressCounter.classList.remove('hidden');
                        window.electronAPI.onCompressProgress(({ processed, total }) => {
                            const percentage = (processed / total) * 100;
                            if(progressBar) progressBar.style.width = `${percentage}%`;
                            progressCounter.textContent = `${processed} / ${total}`;
                        });
                    }
                    
                    const level = document.getElementById('compression-level-slider').value;
                    result = await window.electronAPI.compressFiles({ filePaths: orderedFiles.map(f => f.path), level, ...saveConfig, compressMode });
                
                } else if (config.isMerger) {
                    if(progressBar) progressBar.style.width = '50%';
                    result = await window.electronAPI.mergeFiles({ files: orderedFiles, ...saveConfig });

                } else { // isConverter
                    const convertMode = document.querySelector('input[name="convert-mode"]:checked').value;
                    const isIndividual = convertMode === 'individual';
                    
                    if(progressBar) progressBar.style.width = isIndividual ? '0%' : '50%';
                    if (isIndividual) {
                        progressCounter.textContent = `0 / ${orderedFiles.length}`;
                        progressCounter.classList.remove('hidden');
                        window.electronAPI.onConvertProgress(({ processed, total }) => {
                            const percentage = (processed / total) * 100;
                            if(progressBar) progressBar.style.width = `${percentage}%`;
                            progressCounter.textContent = `${processed} / ${total}`;
                        });
                    }
                    
                    result = await window.electronAPI.convertFiles({ files: orderedFiles, ...saveConfig, convertMode });
                }
                
                if(progressBar && compressMode !== 'individual' && (!config.isConverter || document.querySelector('input[name="convert-mode"]:checked').value !== 'individual')) progressBar.style.width = '100%';

                if (result.success) {
                    const isIndividualMode = (config.isCompressor && compressMode === 'individual') || 
                                           (config.isConverter && document.querySelector('input[name="convert-mode"]:checked').value === 'individual');
                    
                    if (isIndividualMode) {
                         // Correctly escape backslashes for the onclick attribute
                         const safePath = result.path.replace(/\\/g, '\\\\');
                         const operationName = config.isCompressor ? t('compressed') : t('converted');
                         let summaryMessage = `✅ ${t('completed')} ${operationName} ${result.successCount} ${t('filesSuccessfully')}`;
                         if (result.failureCount > 0) {
                             summaryMessage += ` ${t('andFailed')} ${result.failureCount} ${t('files')}`;
                         }
                         statusArea.innerHTML = `<div class="p-3 rounded-lg text-center border border-green-500"><p class="font-semibold text-green-700">${summaryMessage}</p><p class="text-sm mt-1 truncate text-gray-600" title="${result.path}">${t('savedInFolder')} ${result.path}</p><button onclick="openFileLocation('${safePath}')" class="btn-success-action"><svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg><span>${t('openFolder')}</span></button></div>`;
                    } else {
                        // Correctly escape backslashes for the onclick attribute
                        const safePath = result.path.replace(/\\/g, '\\\\');
                        statusArea.innerHTML = `<div class="p-3 rounded-lg text-center border border-green-500"><p class="font-semibold text-green-700">✅ ${t('operationSuccess')}</p><p class="text-sm mt-1 truncate text-gray-600" title="${result.path}">${t('savedIn')} ${result.path}</p><button onclick="openFileLocation('${safePath}')" class="btn-success-action"><svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg><span>${t('openFolder')}</span></button></div>`;
                    }
                } else {
                    throw new Error(result.message);
                }
            } catch (error) {
                // Log the error
                logClientError(`${toolName}-operation`, error, {
                    fileCount: filesData.length,
                    toolName,
                    operation: config.isCompressor ? 'compress' : config.isMerger ? 'merge' : 'convert'
                });
                
                console.error('Operation Error:', error);
                if(progressBarContainer) progressBarContainer.classList.add('hidden');
                if(progressBar) progressBar.style.width = '0%';
                
                // Display a detailed error message
                const errorMessage = error.message || t('unexpectedError');
                statusArea.innerHTML = `
                    <div class="bg-red-50 text-red-800 p-4 rounded-lg text-center border border-red-200">
                        <p class="font-semibold text-lg mb-2">❌ ${t('operationFailed')}</p>
                        <p class="text-sm">${errorMessage}</p>
                        ${error.technicalDetails ? `<details class="mt-2 text-xs"><summary class="cursor-pointer text-red-600">${t('technicalDetails')}</summary><pre class="mt-1 text-right bg-red-100 p-2 rounded overflow-auto max-h-32">${error.technicalDetails}</pre></details>` : ''}
                    </div>
                `;
            } finally {
                actionBtn.disabled = false;
                clearBtn.disabled = false;
                if (config.isCompressor) {
                    window.electronAPI.removeCompressProgressListeners();
                }
                if (config.isConverter) {
                    window.electronAPI.removeConvertProgressListeners();
                }
            }
        });
    };
    
    setupTool({
        toolName: 'compress', inputId: 'compress-input', uploadAreaId: 'compress-upload-area', processViewId: 'compress-process-view',
        fileListId: 'compress-file-list', actionBtnId: 'compress-btn', statusAreaId: 'compress-status-area',
        fileCountId: 'compress-file-count', isCompressor: true, allowedTypes: ['.pdf']
    });
    setupTool({
        toolName: 'convert', inputId: 'convert-input', uploadAreaId: 'convert-upload-area', processViewId: 'convert-process-view',
        fileListId: 'convert-file-list', actionBtnId: 'convert-btn', statusAreaId: 'convert-status-area',
        fileCountId: 'convert-file-count', isConverter: true, allowedTypes: ['.png', '.jpg', '.jpeg']
    });
    setupTool({
        toolName: 'merge', inputId: 'merge-input', uploadAreaId: 'merge-upload-area', processViewId: 'merge-process-view',
        fileListId: 'merge-file-list', actionBtnId: 'merge-btn', statusAreaId: 'merge-status-area',
        fileCountId: 'merge-file-count', isMerger: true, allowedTypes: ['.pdf'],
    });

    // --- Modal Logic ---
    const settingsBtn = document.getElementById('settings-btn');
    const closeSettingsModalBtn = document.getElementById('close-settings-modal-btn');
    const settingsModalOverlay = document.getElementById('settings-modal-overlay');
    
    const aboutBtn = document.getElementById('about-btn');
    const closeAboutModalBtn = document.getElementById('close-about-modal-btn');
    const aboutModalOverlay = document.getElementById('about-modal-overlay');

    const openModal = (overlay) => { 
        overlay.classList.remove('hidden'); 
        overlay.classList.add('active');
    };
    const closeModal = (overlay) => { overlay.classList.add('hidden'); overlay.classList.remove('active'); };

    settingsBtn.addEventListener('click', () => {
        openModal(settingsModalOverlay);
        // Update the settings UI with saved values
        updateSettingsUI();
    });
    closeSettingsModalBtn.addEventListener('click', () => closeModal(settingsModalOverlay));
    settingsModalOverlay.addEventListener('click', (e) => { if (e.target === settingsModalOverlay) closeModal(settingsModalOverlay); });
    
    // === Advanced Settings Handlers ===
    
    // Function to update the settings UI
    function updateSettingsUI() {
        // Update compression quality
        const qualitySelect = document.getElementById('default-quality-select');
        if (qualitySelect) {
            qualitySelect.value = appSettings.defaultQuality;
        }
        
        // Update window size (radio buttons)
        const windowSizeRadios = document.querySelectorAll('input[name="window-size"]');
        windowSizeRadios.forEach(radio => {
            radio.checked = (radio.value === appSettings.windowSizeMode);
        });
        
        // Update language (radio buttons)
        const languageRadios = document.querySelectorAll('input[name="app-language"]');
        languageRadios.forEach(radio => {
            radio.checked = (radio.value === appSettings.language);
        });
    }
    
    // Handler for default quality selection
    const qualitySelect = document.getElementById('default-quality-select');
    if (qualitySelect) {
        qualitySelect.addEventListener('change', (e) => {
            appSettings.defaultQuality = e.target.value;
        });
    }
    
    // Handler for window size radio buttons
    const windowSizeRadios = document.querySelectorAll('input[name="window-size"]');
    windowSizeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                const newMode = e.target.value;
                isCompactMode = (newMode === 'compact');
                appSettings.windowSizeMode = newMode;
                
                // Apply the change to the UI
                document.body.classList.toggle('compact-mode', isCompactMode);
                window.ipcRenderer.send('resize-window', newMode);
            }
        });
    });
    
    // Handler for language change radio buttons (updated)
    const languageRadios = document.querySelectorAll('input[name="app-language"]');
    languageRadios.forEach(radio => {
        radio.addEventListener('change', async (e) => {
            if (e.target.checked) {
                const newLang = e.target.value;
                appSettings.language = newLang;
                
                // Save the language in the system
                await setLanguage(newLang);
                
                // Apply the new language immediately
                applyLanguage(newLang);
            }
        });
    });
    
    // Save settings button
    const settingsSaveBtn = document.getElementById('settings-save-btn');
    if (settingsSaveBtn) {
        settingsSaveBtn.addEventListener('click', () => {
            saveSettings();
            // Show success message (optional)
            settingsSaveBtn.textContent = '✓ ' + t('saved');
            setTimeout(() => {
                settingsSaveBtn.textContent = t('saveChanges');
                closeModal(settingsModalOverlay);
            }, 1000);
        });
    }
    
    // Reset settings button
    const settingsResetBtn = document.getElementById('settings-reset-btn');
    if (settingsResetBtn) {
        settingsResetBtn.disabled = false;
        settingsResetBtn.addEventListener('click', () => {
            if (confirm(t('confirmReset'))) {
                appSettings = {
                    windowSizeMode: 'large',
                    defaultQuality: 'medium'
                };
                saveSettings();
                updateSettingsUI();
                // Show success message
                settingsResetBtn.textContent = '✓ ' + t('resetDone');
                setTimeout(() => {
                    settingsResetBtn.textContent = t('resetSettings');
                }, 2000);
            }
        });
    }

    aboutBtn.addEventListener('click', () => openModal(aboutModalOverlay));
    closeAboutModalBtn.addEventListener('click', () => closeModal(aboutModalOverlay));
    aboutModalOverlay.addEventListener('click', (e) => { if (e.target === aboutModalOverlay) closeModal(aboutModalOverlay); });
    
    // === Link Handlers in About Modal ===
    const githubProfileLink = document.getElementById('github-profile-link');
    const linkedInProfileLink = document.getElementById('linkedin-profile-link');
    const changelogLink = document.getElementById('changelog-link');
    const sourceCodeLink = document.getElementById('source-code-link');
    const issuesLink = document.getElementById('issues-link');
    const myLinksContainer = document.getElementById('my-links');
    
    // Function to open external links correctly
    const openLink = (url) => {
        window.electronAPI.openExternalLink(url).catch(err => {
            console.error('Failed to open link:', err);
        });
    };
    
    // Links from translations.js
    if (githubProfileLink) {
        githubProfileLink.href = 'javascript:void(0)';
        githubProfileLink.addEventListener('click', (e) => {
            e.preventDefault();
            openLink(links.github);
        });
    }
    if (linkedInProfileLink) {
        linkedInProfileLink.href = 'javascript:void(0)';
        linkedInProfileLink.addEventListener('click', (e) => {
            e.preventDefault();
            openLink(links.linkedIn);
        });
    }
    if (changelogLink) {
        changelogLink.href = 'javascript:void(0)';
        changelogLink.addEventListener('click', (e) => {
            e.preventDefault();
            openLink(links.changelog);
        });
    }
    if (sourceCodeLink) {
        sourceCodeLink.href = 'javascript:void(0)';
        sourceCodeLink.addEventListener('click', (e) => {
            e.preventDefault();
            openLink(links.sourceCode);
        });
    }
    if (issuesLink) {
        issuesLink.href = 'javascript:void(0)';
        issuesLink.addEventListener('click', (e) => {
            e.preventDefault();
            openLink(links.issues);
        });
    }
    
// --- Edit Modal Logic (Replaces Rotate Modal) ---
    const editModalOverlay = document.getElementById('edit-modal-overlay');
    const closeEditModalBtn = document.getElementById('close-edit-modal-btn');
    const editModalTitle = document.getElementById('edit-modal-title');
    const editModalViewSwitcher = document.getElementById('edit-modal-view-switcher');
    const pageNavControls = document.getElementById('page-nav-controls');
    const rotateControls = document.getElementById('rotate-controls');
    
    const rotateView = document.getElementById('rotate-view');
    const orderView = document.getElementById('order-view');
    const orderFileList = document.getElementById('order-file-list');
    
    const gridViewBtn = document.getElementById('edit-modal-grid-view-btn');
    const listViewBtn = document.getElementById('edit-modal-list-view-btn');

    const rotateCanvas = document.getElementById('rotate-canvas');
    const rotateLoader = document.getElementById('rotate-loader');
    const rotatePreviewContainer = document.getElementById('rotate-preview-container');
    const rotateLeftBtn = document.getElementById('rotate-left-btn');
    const rotateRightBtn = document.getElementById('rotate-right-btn');
    const editSaveBtn = document.getElementById('edit-save-btn');
    const zoomInBtn = document.getElementById('zoom-in-btn');
    const zoomOutBtn = document.getElementById('zoom-out-btn');

    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    const currentPageInput = document.getElementById('current-page-input');
    const totalPagesSpan = document.getElementById('total-pages-span');

    const ctx = rotateCanvas.getContext('2d');
    let activeFileData = null;
    let activeFileSourceTool = null;
    let pagePreviews = []; // Array of objects: { originalIndex, dataUrl, rotation }
    let currentPageIndex = 0;
    let currentScale = 1;
    let imagePreview = new Image();

    const drawRotated = (rotationAngle) => {
        if (!imagePreview.src) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, rotateCanvas.width, rotateCanvas.height);
        
        // Negate the angle for Canvas API (clockwise) to match PDF standard (counter-clockwise)
        const rad = -rotationAngle * Math.PI / 180;
        const isSideways = rotationAngle === 90 || rotationAngle === 270;
        
        const w = imagePreview.width;
        const h = imagePreview.height;
        
        const rotatedW = isSideways ? h : w;
        const rotatedH = isSideways ? w : h;

        rotateCanvas.width = rotatedW * currentScale;
        rotateCanvas.height = rotatedH * currentScale;

        ctx.translate(rotateCanvas.width / 2, rotateCanvas.height / 2);
        ctx.rotate(rad);
        ctx.scale(currentScale, currentScale);
        ctx.drawImage(imagePreview, -w / 2, -h / 2);
    };

    imagePreview.onload = () => {
        rotateLoader.classList.add('hidden');
        const containerWidth = rotatePreviewContainer.clientWidth;
        const containerHeight = rotatePreviewContainer.clientHeight;
        const pageRotation = pagePreviews[currentPageIndex]?.rotation || 0;
        const isSideways = pageRotation === 90 || pageRotation === 270;

        const imageW = isSideways ? imagePreview.height : imagePreview.width;
        const imageH = isSideways ? imagePreview.width : imagePreview.height;
        
        const scaleX = containerWidth / imageW;
        const scaleY = containerHeight / imageH;
        currentScale = Math.min(scaleX, scaleY, 1);
        
        drawRotated(pageRotation);
    };

    const updatePageNavigation = () => {
        totalPagesSpan.textContent = pagePreviews.length;
        currentPageInput.value = currentPageIndex + 1;
        prevPageBtn.disabled = currentPageIndex === 0;
        nextPageBtn.disabled = currentPageIndex === pagePreviews.length - 1;
    };

    const loadPagePreview = (index) => {
        if (index < 0 || index >= pagePreviews.length) return;
        currentPageIndex = index;
        rotateLoader.classList.remove('hidden');
        imagePreview.src = pagePreviews[index].dataUrl; // The dataUrl is already loaded
        updatePageNavigation();
    };
    
    const openEditModal = async (fileData, sourceTool) => {
        activeFileData = fileData;
        activeFileSourceTool = sourceTool;
        pagePreviews = [];
        currentPageIndex = 0;
        
        orderView.classList.add('hidden');
        rotateView.classList.remove('hidden');
        editModalViewSwitcher.classList.add('hidden');
        pageNavControls.classList.add('hidden');
        rotateControls.classList.add('hidden'); // Hide all controls initially
        orderFileList.innerHTML = '';
        
        openModal(editModalOverlay);

        const isMultiPageMerge = sourceTool === 'merge' && fileData.pageCount > 1;

        if (isMultiPageMerge) {
            editModalTitle.textContent = t('editAndReorderPages');
            editModalViewSwitcher.classList.remove('hidden');
            pageNavControls.classList.remove('hidden');
            rotateControls.classList.remove('hidden');

            gridViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
            
            rotateLoader.classList.remove('hidden');
            // Call both functions together to get images and data
            const [previewsResult, detailsResult] = await Promise.all([
                window.electronAPI.getPdfPagePreviews(fileData.file.path),
                window.electronAPI.getPdfPageDetails(fileData.file.path)
            ]);
            rotateLoader.classList.add('hidden');

            if (previewsResult.success && detailsResult.success) {
                if (fileData.pageModifications && fileData.pageModifications.length === previewsResult.previews.length) {
                    // Case 1: Re-opening a previously modified file
                    // Use the saved modifications with the new images
                    pagePreviews = fileData.pageModifications.map(mod => ({
                        ...mod, // Contains the saved originalIndex and rotation
                        dataUrl: previewsResult.previews[mod.originalIndex],
                    }));
                } else {
                    // Case 2: Opening the file for the first time
                    // Use the original rotation data from the file
                    pagePreviews = detailsResult.details.map(detail => ({
                        ...detail, // Contains the original originalIndex and rotation
                        dataUrl: previewsResult.previews[detail.originalIndex],
                    }));
                }
                
                renderOrderList();
                loadPagePreview(0);
            } else {
                alert(`${t('failedToLoadPreviews')} ${previewsResult.message || detailsResult.message}`);
                closeModal(editModalOverlay);
            }
        } else { // Single page file (from merge or convert)
            editModalTitle.textContent = t('editRotation');
            rotateLoader.classList.remove('hidden');
            rotateControls.classList.remove('hidden'); // Show rotate controls
            
            const file = fileData.file;
            const isPdf = file.path.toLowerCase().endsWith('.pdf');
            
            // Create a single-item pagePreviews array to standardize the logic
             pagePreviews = [{
                originalIndex: 0,
                dataUrl: '', // Will be loaded next
                rotation: fileData.rotation || 0,
            }];
            
            if (isPdf) {
                const result = await window.electronAPI.getPdfPagePreview(file.path);
                if (result.success) {
                    pagePreviews[0].dataUrl = result.dataUrl;
                    imagePreview.src = result.dataUrl;
                } else {
                    alert(`${t('failedToLoadPreview')} ${result.message}`);
                    closeModal(editModalOverlay);
                }
            } else {
                 pagePreviews[0].dataUrl = file.path; // For images, the path is the source
                 imagePreview.src = file.path;
            }
        }
    };

    const renderOrderList = () => {
        orderFileList.innerHTML = pagePreviews.map((page, index) => `
            <li class="group bg-white p-2 rounded-lg flex items-center gap-3 cursor-grab border border-gray-200" draggable="true" data-original-index="${page.originalIndex}" data-current-index="${index}" >
                <svg xmlns="http://www.w3.org/2000/svg" class="drag-handle w-5 h-5 text-gray-400 pointer-events-none flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
                <img src="${page.dataUrl}" class="w-12 h-12 object-contain rounded-md bg-gray-100" style="transform: rotate(${-page.rotation}deg);"/>
                <span class="font-semibold text-gray-700">${t('page')} ${page.originalIndex + 1}</span>
            </li>
        `).join('');
    };
    
    // --- Edit Modal Event Listeners ---
    
    gridViewBtn.addEventListener('click', () => {
        // Save the new order from orderFileList before switching
        const orderedListItems = orderFileList.querySelectorAll('li');
        if (orderedListItems.length > 0) {
            const pageMap = new Map(pagePreviews.map(p => [p.originalIndex, p]));
            const newOrderedPreviews = [];
            orderedListItems.forEach(element => {
                const originalIndex = parseInt(element.dataset.originalIndex, 10);
                newOrderedPreviews.push(pageMap.get(originalIndex));
            });
            pagePreviews = newOrderedPreviews;
        }
        
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
        orderView.classList.add('hidden');
        rotateView.classList.remove('hidden');
        if (activeFileData.pageCount > 1) {
            pageNavControls.classList.remove('hidden');
        }
        rotateControls.classList.remove('hidden');
        
        // Reload the current page after updating the order
        loadPagePreview(currentPageIndex);
    });

    listViewBtn.addEventListener('click', () => {
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
        rotateView.classList.add('hidden');
        orderView.classList.remove('hidden');
        pageNavControls.classList.add('hidden');
        rotateControls.classList.add('hidden');
        renderOrderList();
    });

    prevPageBtn.addEventListener('click', () => loadPagePreview(currentPageIndex - 1));
    nextPageBtn.addEventListener('click', () => loadPagePreview(currentPageIndex + 1));
    currentPageInput.addEventListener('change', () => {
        const newPage = parseInt(currentPageInput.value, 10);
        if (!isNaN(newPage) && newPage > 0 && newPage <= pagePreviews.length) {
            loadPagePreview(newPage - 1);
        } else {
            currentPageInput.value = currentPageIndex + 1;
        }
    });

    rotateLeftBtn.addEventListener('click', () => {
        const page = pagePreviews[currentPageIndex];
        if (page) {
            // Rotate Left is counter-clockwise, which means ADDING to the angle in PDF standard
            page.rotation = (page.rotation + 90) % 360;
            drawRotated(page.rotation);
        }
    });

    rotateRightBtn.addEventListener('click', () => {
        const page = pagePreviews[currentPageIndex];
        if (page) {
            // Rotate Right is clockwise, which means SUBTRACTING from the angle in PDF standard
            page.rotation = (page.rotation - 90 + 360) % 360;
            drawRotated(page.rotation);
        }
    });
    
    zoomInBtn.addEventListener('click', () => {
        currentScale = parseFloat((currentScale + 0.1).toFixed(2));
        const pageRotation = pagePreviews[currentPageIndex]?.rotation || 0;
        drawRotated(pageRotation);
    });

    zoomOutBtn.addEventListener('click', () => {
        if (currentScale > 0.2) { 
            currentScale = parseFloat((currentScale - 0.1).toFixed(2));
            const pageRotation = pagePreviews[currentPageIndex]?.rotation || 0;
            drawRotated(pageRotation);
        }
    });

    editSaveBtn.addEventListener('click', () => {
        if (activeFileData) {
            if (activeFileSourceTool === 'merge' && activeFileData.pageCount > 1) {
                const orderedListItems = orderFileList.querySelectorAll('li');
                if (orderedListItems.length > 0) {
                    const pageMap = new Map(pagePreviews.map(p => [p.originalIndex, p]));
                    const newOrderedPreviews = [];
                    orderedListItems.forEach(element => {
                        const originalIndex = parseInt(element.dataset.originalIndex, 10);
                        newOrderedPreviews.push(pageMap.get(originalIndex));
                    });
                    pagePreviews = newOrderedPreviews;
                }
                
                activeFileData.pageModifications = pagePreviews.map(p => ({
                    originalIndex: p.originalIndex,
                    rotation: p.rotation
                }));

                activeFileData.rotation = pagePreviews[0]?.rotation || 0;
            } else {
                activeFileData.rotation = pagePreviews[0]?.rotation || 0;
            }

            const fileListItem = document.querySelector(`li[data-file-path="${CSS.escape(activeFileData.file.path)}"]`);
            if (fileListItem) {
                const previewDiv = fileListItem.querySelector('.w-16 > div');
                if (previewDiv) previewDiv.style.transform = `rotate(${-activeFileData.rotation}deg)`;
            }
        }
        closeModal(editModalOverlay);
    });

    closeEditModalBtn.addEventListener('click', () => closeModal(editModalOverlay));
    editModalOverlay.addEventListener('click', (e) => { if (e.target === editModalOverlay) closeModal(editModalOverlay); });

    // Drag and drop for ordering pages
    let draggingPage = null;
    orderFileList.addEventListener('dragstart', e => {
        if (e.target.tagName === 'LI') {
            draggingPage = e.target;
            document.documentElement.classList.add('grabbing');
            setTimeout(() => e.target.classList.add('opacity-50'), 0);
        }
    });
    orderFileList.addEventListener('dragend', () => {
        if(draggingPage) {
            document.documentElement.classList.remove('grabbing');
            draggingPage.classList.remove('opacity-50');
            draggingPage = null;
        }
    });
    orderFileList.addEventListener('dragover', e => {
        e.preventDefault();
        const afterElement = getDragAfterElement(orderFileList, e.clientY);
        if (draggingPage) {
            if (afterElement == null) orderFileList.appendChild(draggingPage);
            else orderFileList.insertBefore(draggingPage, afterElement);
        }
    });
    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('li:not(.opacity-50)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) return { offset, element: child };
            else return closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }


    document.addEventListener('keydown', (e) => {
        if (!editModalOverlay.classList.contains('hidden')) {
            if (e.key === 'Escape') closeModal(editModalOverlay);
            if (pageNavControls.classList.contains('hidden')) return;

            if (e.key === 'ArrowUp') {
                e.preventDefault();
                loadPagePreview(currentPageIndex - 1);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                loadPagePreview(currentPageIndex + 1);
            }
        }
        if (e.key === 'Escape' && !aboutModalOverlay.classList.contains('hidden')) {
            closeModal(aboutModalOverlay);
        }
    });
    
    // === First Run Welcome Modal ===
    const welcomeModalOverlay = document.getElementById('welcome-modal-overlay');
    const welcomeCompactBtn = document.getElementById('welcome-compact-btn');
    const welcomeLargeBtn = document.getElementById('welcome-large-btn');
    const dontShowWelcomeCheckbox = document.getElementById('dont-show-welcome');
    let selectedWindowSize = 'large'; // Temporarily selected size
    
    function showWelcomeModal() {
        welcomeModalOverlay.classList.remove('hidden');
        welcomeModalOverlay.classList.add('flex');
    }
    
    function closeWelcomeModal() {
        welcomeModalOverlay.classList.add('hidden');
        welcomeModalOverlay.classList.remove('flex');
    }
    
    function highlightSelectedSize(mode) {
        // Remove selection from all buttons
        welcomeCompactBtn.classList.remove('border-blue-500', 'bg-blue-50');
        welcomeLargeBtn.classList.remove('border-blue-500', 'bg-blue-50');
        
        // Add selection to the chosen button
        if (mode === 'compact') {
            welcomeCompactBtn.classList.add('border-blue-500', 'bg-blue-50');
        } else {
            welcomeLargeBtn.classList.add('border-blue-500', 'bg-blue-50');
        }
    }
    
    function selectSize(mode) {
        selectedWindowSize = mode;
        highlightSelectedSize(mode);
        
        // Apply instant switch for preview
        isCompactMode = (mode === 'compact');
        document.body.classList.toggle('compact-mode', isCompactMode);
        window.ipcRenderer.send('resize-window', mode);
    }
    
    function applyWindowSize() {
        // Save settings permanently
        appSettings.windowSizeMode = selectedWindowSize;
        saveSettings();
        
        // Save the setting to not show again
        if (dontShowWelcomeCheckbox.checked) {
            localStorage.setItem('welcomeShown', 'true');
        }
        
        closeWelcomeModal();
    }
    
    function skipWelcome() {
        // Revert size to the original state before closing
        const originalMode = appSettings.windowSizeMode;
        isCompactMode = (originalMode === 'compact');
        document.body.classList.toggle('compact-mode', isCompactMode);
        window.ipcRenderer.send('resize-window', originalMode);
        
        // Save that the user skipped the message
        if (dontShowWelcomeCheckbox.checked) {
            localStorage.setItem('welcomeShown', 'true');
        }
        closeWelcomeModal();
    }
    
    welcomeCompactBtn.addEventListener('click', () => selectSize('compact'));
    welcomeLargeBtn.addEventListener('click', () => selectSize('large'));
    
    // Add handlers for close, skip, and apply buttons
    const closeWelcomeBtn = document.getElementById('close-welcome-btn');
    const skipWelcomeBtn = document.getElementById('skip-welcome-btn');
    const applyWelcomeBtn = document.getElementById('apply-welcome-btn');
    
    if (closeWelcomeBtn) {
        closeWelcomeBtn.addEventListener('click', skipWelcome);
    }
    
    if (skipWelcomeBtn) {
        skipWelcomeBtn.addEventListener('click', skipWelcome);
    }
    
    if (applyWelcomeBtn) {
        applyWelcomeBtn.addEventListener('click', applyWindowSize);
    }
    
    // Select large size by default
    highlightSelectedSize('large');
    
    // Check if the message has been shown before
    function checkFirstRun() {
        const welcomeShown = localStorage.getItem('welcomeShown');
        if (!welcomeShown) {
            // A short delay to ensure the page is fully loaded
            setTimeout(() => {
                showWelcomeModal();
            }, 500);
        }
    }
    
    // Apply the saved language on page load
    applyLanguage(appSettings.language);
    
    // Check for updates and show "What's New" modal if necessary
    checkVersionAndShowWhatsNew();

    // Check for first run
    checkFirstRun();

    // --- Update Notification Logic ---
    const updateModalOverlay = document.getElementById('update-modal-overlay');
    const updateModalMsg = document.getElementById('update-modal-msg');
    const closeUpdateModalBtn = document.getElementById('close-update-modal-btn');
    const updateLaterBtn = document.getElementById('update-later-btn');
    const updateDownloadBtn = document.getElementById('update-download-btn');
    const skipVersionCheckbox = document.getElementById('skip-version-checkbox');
    let newVersion = null;

    function showUpdateModal(version) {
        newVersion = version;
        const skippedVersion = localStorage.getItem('skipped_version');

        if (skippedVersion === version) {
            console.log(`Skipping update notification for version ${version}`);
            return;
        }

        updateModalMsg.textContent = t('updateAvailableMsg').replace('{version}', version);
        updateModalOverlay.classList.remove('hidden');
        updateModalOverlay.classList.add('active');
    }

    function closeUpdateModal() {
        updateModalOverlay.classList.add('hidden');
        updateModalOverlay.classList.remove('active');
    }

    closeUpdateModalBtn.addEventListener('click', closeUpdateModal);
    updateModalOverlay.addEventListener('click', (e) => {
        if (e.target === updateModalOverlay) {
            closeUpdateModal();
        }
    });

    updateLaterBtn.addEventListener('click', () => {
        if (skipVersionCheckbox.checked && newVersion) {
            localStorage.setItem('skipped_version', newVersion);
        }
        closeUpdateModal();
    });

    updateDownloadBtn.addEventListener('click', () => {
        // Open the latest release page on GitHub
        window.electronAPI.openExternalLink('https://github.com/sagheerys/shark-pdf/releases/latest');
        closeUpdateModal();
    });

    // Listen for the update available event from the main process
    window.electronAPI.onUpdateAvailable((version) => {
        showUpdateModal(version);
    });

    // For testing purposes, you can manually trigger the modal
    // Uncomment the line below to test the modal's appearance
    // setTimeout(() => showUpdateModal('1.3.0'), 2000);
});
