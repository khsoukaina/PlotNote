const { app, BrowserWindow, globalShortcut,
        Tray, Menu, nativeImage, ipcMain, screen } = require("electron");
const path = require("path");

let mainWindow;
let tray;
let isVisible    = true;
let isDragging   = false;
let dragOffsetX  = 0;
let dragOffsetY  = 0;
let dragInterval = null;

const FAB_W = 60;
const FAB_H = 60;
const PAN_W = 420;
const PAN_H = 620;

// ─── Position sauvegardée ───────────────────────────
let savedFabX = null;
let savedFabY = null;

function getScreen() {
  return screen.getPrimaryDisplay().workAreaSize;
}

function createWindow() {
  const { width, height } = getScreen();
  mainWindow = new BrowserWindow({
    width:           FAB_W,
    height:          FAB_H,
    x:               width  - FAB_W - 20,
    y:               height - FAB_H - 20,
    alwaysOnTop:     true,
    type:            "panel",
    frame:           false,
    transparent:     true,
    backgroundColor: "#00000000",
    resizable:       false,
    movable:         true,
    skipTaskbar:     false,
    hasShadow:       false,
    webPreferences: {
      nodeIntegration:  false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });
  mainWindow.setAlwaysOnTop(true, "floating", 1);
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  const isDev = process.env.NODE_ENV === "development";
  isDev
    ? mainWindow.loadURL("http://localhost:5173")
    : mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
}

ipcMain.on("start-drag", () => {
  const winPos   = mainWindow.getPosition();
  const mousePos = screen.getCursorScreenPoint();
  dragOffsetX = mousePos.x - winPos[0];
  dragOffsetY = mousePos.y - winPos[1];
  isDragging  = true;
  dragInterval = setInterval(() => {
    if (!isDragging) { clearInterval(dragInterval); return; }
    const mouse   = screen.getCursorScreenPoint();
    const { width, height } = getScreen();
    const winSize = mainWindow.getSize();
    const newX = Math.max(0, Math.min(width - winSize[0], mouse.x - dragOffsetX));
    const newY = Math.max(0, Math.min(height - winSize[1], mouse.y - dragOffsetY));
    mainWindow.setPosition(newX, newY);
  }, 16);
});

ipcMain.on("stop-drag", () => {
  isDragging = false;
  if (dragInterval) { clearInterval(dragInterval); dragInterval = null; }
});

ipcMain.on("open-panel", () => {
  // Sauvegarder position actuelle du FAB
  const pos = mainWindow.getPosition();
  savedFabX = pos[0];
  savedFabY = pos[1];
  const { width, height } = getScreen();
  mainWindow.setResizable(true);
  mainWindow.setMinimumSize(320, 400);
  mainWindow.setSize(PAN_W, PAN_H, true);
  mainWindow.setPosition(
    Math.round((width  - PAN_W) / 2),
    Math.round((height - PAN_H) / 2),
    true
  );
});

ipcMain.on("close-panel", () => {
  const { width, height } = getScreen();
  mainWindow.setResizable(false);
  mainWindow.setMinimumSize(0, 0);
  mainWindow.setSize(FAB_W, FAB_H, true);
  // Restaurer la position sauvegardée
  const x = savedFabX !== null ? savedFabX : width  - FAB_W - 20;
  const y = savedFabY !== null ? savedFabY : height - FAB_H - 20;
  mainWindow.setPosition(x, y, true);
});

function createTray() {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  const menu = Menu.buildFromTemplate([
    { label: "🎬 CineCoach", enabled: false },
    { type: "separator" },
    { label: "👁 Afficher / Masquer", click: () => {
        isVisible ? mainWindow.hide() : mainWindow.show();
        isVisible = !isVisible;
    }},
    { type: "separator" },
    { label: "❌ Quitter", click: () => app.quit() },
  ]);
  tray.setToolTip("CineCoach 🎬");
  tray.setContextMenu(menu);
}

app.commandLine.appendSwitch("ozone-platform", "x11");
app.commandLine.appendSwitch("enable-transparent-visuals");

app.whenReady().then(() => {
  createWindow();
  createTray();
  globalShortcut.register("CommandOrControl+Shift+C", () => {
    isVisible ? mainWindow.hide() : mainWindow.show();
    isVisible = !isVisible;
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
  if (dragInterval) clearInterval(dragInterval);
});
