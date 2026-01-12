const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { spawn, execSync } = require('child_process');
const http = require('http');

let mainWindow;
let serverProcess;

const isDev = !app.isPackaged;
const PORT = 3000;

// Wait for server to be ready
function waitForServer(url, timeout = 30000) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();

        const check = () => {
            http.get(url, (res) => {
                if (res.statusCode === 200 || res.statusCode === 304) {
                    resolve();
                } else {
                    retry();
                }
            }).on('error', retry);
        };

        const retry = () => {
            if (Date.now() - startTime > timeout) {
                reject(new Error('Server startup timeout'));
            } else {
                setTimeout(check, 500);
            }
        };

        check();
    });
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#0a0a0f',
            symbolColor: '#ffffff',
            height: 32
        },
        backgroundColor: '#0a0a0f',
        show: false
    });

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.loadURL(`http://localhost:${PORT}`);

    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

async function startServer() {
    if (isDev) {
        console.log('Dev mode: waiting for external server...');
        await waitForServer(`http://localhost:${PORT}`);
        return;
    }

    // In production, start the standalone server
    const serverDir = path.join(process.resourcesPath, 'standalone');
    const serverScript = path.join(serverDir, 'server.js');

    console.log('Starting server from:', serverScript);
    console.log('Server directory:', serverDir);

    // Find node executable - use the system's node
    let nodeExe = 'node';

    // Set up environment for standalone server
    const env = {
        ...process.env,
        PORT: PORT.toString(),
        HOSTNAME: 'localhost',
        NODE_ENV: 'production',
        DATABASE_URL: `file:${path.join(process.resourcesPath, 'prisma', 'transactions.db')}`
    };

    console.log('DATABASE_URL:', env.DATABASE_URL);

    serverProcess = spawn(nodeExe, [serverScript], {
        cwd: serverDir,
        env,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
    });

    serverProcess.stdout.on('data', (data) => {
        console.log(`Server: ${data}`);
    });

    serverProcess.stderr.on('data', (data) => {
        console.error(`Server Error: ${data}`);
    });

    serverProcess.on('error', (err) => {
        console.error('Failed to start server:', err);
    });

    serverProcess.on('exit', (code) => {
        console.log('Server exited with code:', code);
    });

    // Wait for server to be ready
    await waitForServer(`http://localhost:${PORT}`);
    console.log('Server is ready!');
}

app.whenReady().then(async () => {
    try {
        await startServer();
        createWindow();
    } catch (err) {
        console.error('Failed to start:', err);
        app.quit();
    }

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (serverProcess) {
        serverProcess.kill();
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    if (serverProcess) {
        serverProcess.kill();
    }
});
