const { app, BrowserWindow, net, protocol, shell } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const DIST = path.join(__dirname, '..', 'dist')
// A real origin (not file://) so saved progress and module scripts behave as they do on the web.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }])

const openOutside = url => { if (/^https:\/\//.test(url)) shell.openExternal(url) }

function createWindow() {
  const win = new BrowserWindow({
    width: 1240, height: 820, minWidth: 380, minHeight: 600, backgroundColor: '#0b3440', autoHideMenuBar: true, title: 'Learn To Grow',
    icon: path.join(DIST, 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  win.webContents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://banyan/')) { e.preventDefault(); openOutside(url) } })
  win.loadURL('app://banyan/index.html')
}

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const file = path.normalize(path.join(DIST, decodeURIComponent(new URL(req.url).pathname)))
    if (!file.startsWith(DIST + path.sep)) return new Response('Not found', { status: 404 })
    return net.fetch(pathToFileURL(file).toString())
  })
  createWindow()
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow() })
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
