const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("electronAPI", {
  platform:   process.platform,
  openPanel:  ()       => ipcRenderer.send("open-panel"),
  closePanel: ()       => ipcRenderer.send("close-panel"),
  startDrag:  ()       => ipcRenderer.send("start-drag"),
  moveDrag:   (x, y)  => ipcRenderer.send("move-drag", { x, y }),
  stopDrag:   ()       => ipcRenderer.send("stop-drag"),
});
