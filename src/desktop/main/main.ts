import { app, BrowserWindow, ipcMain, desktopCapturer, systemPreferences } from 'electron';
import * as path from 'path';
import { CaptureSource, Session } from '@/shared/types';

if (require('electron-squirrel-startup')) {
  app.quit();
}

class ReportifyMain {
  private mainWindow: BrowserWindow | null = null;
  private currentSession: Session | null = null;

  constructor() {
    this.setupApp();
    this.setupIPC();
  }

  private setupApp(): void {
    app.on('ready', this.createWindow.bind(this));
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createWindow();
      }
    });
  }

  private async createWindow(): Promise<void> {
    this.mainWindow = new BrowserWindow({
      height: 900,
      width: 1400,
      webPreferences: {
        preload: path.join(__dirname, '../preload/preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    if (process.env.NODE_ENV === 'development') {
      this.mainWindow.loadURL('http://localhost:3001');
      this.mainWindow.webContents.openDevTools();
    } else {
      this.mainWindow.loadFile(path.join(__dirname, '../../web/out/index.html'));
    }
  }

  private setupIPC(): void {
    ipcMain.handle('get-capture-sources', this.getCaptureSourcesHandler.bind(this));
    ipcMain.handle('request-permissions', this.requestPermissionsHandler.bind(this));
    ipcMain.handle('start-capture', this.startCaptureHandler.bind(this));
    ipcMain.handle('stop-capture', this.stopCaptureHandler.bind(this));
    ipcMain.handle('pause-capture', this.pauseCaptureHandler.bind(this));
    ipcMain.handle('resume-capture', this.resumeCaptureHandler.bind(this));
  }

  private async getCaptureSourcesHandler(): Promise<CaptureSource[]> {
    try {
      const sources = await desktopCapturer.getSources({
        types: ['window', 'screen'],
        thumbnailSize: { width: 300, height: 200 }
      });

      const captureSources: CaptureSource[] = sources.map(source => ({
        type: source.id.startsWith('screen') ? 'screen' : 'window',
        id: source.id,
        name: source.name,
        enabled: false
      }));

      captureSources.push(
        {
          type: 'audio-input',
          id: 'default-microphone',
          name: 'Default Microphone',
          enabled: false
        },
        {
          type: 'audio-output',
          id: 'default-speakers',
          name: 'System Audio',
          enabled: false
        }
      );

      return captureSources;
    } catch (error) {
      console.error('Error getting capture sources:', error);
      return [];
    }
  }

  private async requestPermissionsHandler(): Promise<boolean> {
    try {
      if (process.platform === 'darwin') {
        const cameraAccess = await systemPreferences.askForMediaAccess('camera');
        const microphoneAccess = await systemPreferences.askForMediaAccess('microphone');
        const screenAccess = systemPreferences.getMediaAccessStatus('screen');

        if (screenAccess !== 'granted') {
          console.warn('Screen recording permission not granted');
        }

        return cameraAccess && microphoneAccess;
      }
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  private async startCaptureHandler(
    event: Electron.IpcMainInvokeEvent,
    sources: CaptureSource[],
    agentId: string,
    customerId?: string
  ): Promise<Session> {
    const session: Session = {
      id: this.generateSessionId(),
      agentId,
      customerId,
      startTime: new Date(),
      sources: sources.filter(s => s.enabled),
      consentFlags: {
        audioRecording: sources.some(s => s.type.includes('audio') && s.enabled),
        screenCapture: sources.some(s => ['screen', 'window'].includes(s.type) && s.enabled),
        keystrokeLogging: false,
        customerConsent: true
      },
      mediaUris: [],
      status: 'recording'
    };

    this.currentSession = session;

    console.log('Started capture session:', session.id);
    return session;
  }

  private async stopCaptureHandler(): Promise<void> {
    if (this.currentSession) {
      this.currentSession.endTime = new Date();
      this.currentSession.status = 'processing';
      console.log('Stopped capture session:', this.currentSession.id);

      this.currentSession = null;
    }
  }

  private async pauseCaptureHandler(): Promise<void> {
    console.log('Paused capture');
  }

  private async resumeCaptureHandler(): Promise<void> {
    console.log('Resumed capture');
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

new ReportifyMain();