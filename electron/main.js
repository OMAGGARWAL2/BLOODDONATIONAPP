const { app, BrowserWindow, dialog, session } = require('electron');
const http = require('http');
const { once } = require('events');
const { startServer } = require('../backend/server');

const port = Number(process.env.PORT) || 5000;
let mainWindow;
let backendServer;

function isBackendAvailable() {
    return new Promise(resolve => {
        const request = http.get({
            hostname: '127.0.0.1',
            port,
            path: '/html/donation.html',
            timeout: 1500
        }, response => {
            response.resume();
            resolve(response.statusCode === 200);
        });

        request.on('timeout', () => {
            request.destroy();
            resolve(false);
        });
        request.on('error', () => resolve(false));
    });
}

async function ensureBackend() {
    if (await isBackendAvailable()) return;

    backendServer = startServer();
    await once(backendServer, 'listening');
}

async function createWindow() {
    await ensureBackend();

    session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
        const isLocalApp = webContents.getURL().startsWith(`http://localhost:${port}/`);
        callback(permission === 'geolocation' && isLocalApp);
    });

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 850,
        minWidth: 900,
        minHeight: 650,
        backgroundColor: '#f7f5f6',
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    await mainWindow.loadURL(`http://localhost:${port}/`);
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(createWindow).catch(error => {
    console.error('Unable to start the SaveLife desktop app:', error);
    dialog.showErrorBox(
        'SaveLife could not start',
        `The app could not start its local web server on port ${port}.\n\n${error.message}`
    );
    app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow().catch(error => {
            console.error('Unable to reopen the SaveLife window:', error);
            dialog.showErrorBox('SaveLife could not open', error.message);
        });
    }
});

app.on('before-quit', () => {
    if (backendServer && backendServer.listening) {
        backendServer.close();
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
