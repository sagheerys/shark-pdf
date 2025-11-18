const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  compressFiles: (args) => ipcRenderer.invoke('compress-files', args),
  convertFiles: (files) => ipcRenderer.invoke('convert-files', files),
  mergeFiles: (files) => ipcRenderer.invoke('merge-files', files),
  getPdfThumbnail: (filePath) => ipcRenderer.invoke('get-pdf-thumbnail', filePath),
  getPdfPagePreview: (filePath) => ipcRenderer.invoke('get-pdf-page-preview', filePath),
  getPdfPagePreviews: (filePath) => ipcRenderer.invoke('get-pdf-page-previews', filePath),
  getPdfPageCounts: (filePaths) => ipcRenderer.invoke('get-pdf-page-counts', filePaths),
  getPdfPageDetails: (filePath) => ipcRenderer.invoke('get-pdf-page-details', filePath),

  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  logError: (errorData) => ipcRenderer.invoke('log-client-error', errorData),
  openExternalLink: (url) => ipcRenderer.invoke('open-external-link', url),
  onCompressProgress: (callback) => ipcRenderer.on('compress-progress', (_event, ...args) => callback(...args)),
  onUpdateAvailable: (callback) => ipcRenderer.on('update_available', (_event, ...args) => callback(...args)),
  removeCompressProgressListeners: () => ipcRenderer.removeAllListeners('compress-progress'),
  onConvertProgress: (callback) => ipcRenderer.on('convert-progress', (_event, ...args) => callback(...args)),
  removeConvertProgressListeners: () => ipcRenderer.removeAllListeners('convert-progress'),

  // Language settings management
  getLanguageSettings: () => ipcRenderer.invoke('get-language-settings'),
  saveLanguageSettings: (language) => ipcRenderer.invoke('save-language-settings', language),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
});

contextBridge.exposeInMainWorld('ipcRenderer', {
    send: (channel, data) => {
        const validChannels = ['open-folder', 'resize-window'];
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, data);
        }
    }
});