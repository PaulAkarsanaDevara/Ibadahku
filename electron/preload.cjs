const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  tampilkan: () => ipcRenderer.send('tampilkan'),
});
