import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { config } from 'dotenv';
import { AudioCapture } from './audioCapture';
import { DeepgramClient } from './deepgramClient';
import { AgentProcessor } from './agentProcessor';
import { AcousticProcessor } from './acousticProcessor';

config();

let mainWindow: BrowserWindow | null = null;
let audioCapture: AudioCapture | null = null;
let deepgramClient: DeepgramClient | null = null;
let acousticProcessor: AcousticProcessor | null = null;
let agentProcessor: AgentProcessor | null = null;
let currentRubric: string = '';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  agentProcessor = new AgentProcessor(currentRubric);
  acousticProcessor = new AcousticProcessor();
  
  acousticProcessor.onFeatures((result) => {
    agentProcessor?.setAcousticFeatures(result.description);
  });
  
  ipcMain.handle('set-rubric', async (_event, rubric: string) => {
    currentRubric = rubric;
    if (agentProcessor) {
      agentProcessor.setRubric(rubric);
    }
  });

  ipcMain.handle('start-recording', async () => {
    if (!mainWindow) return;
    
    try {
      audioCapture = new AudioCapture();
      const deepgramKey = process.env.DEEPGRAM_API_KEY;
      if (!deepgramKey) {
        throw new Error('DEEPGRAM_API_KEY not found in environment variables');
      }
      deepgramClient = new DeepgramClient(deepgramKey);
      
      audioCapture.onAudioChunk((chunk: Buffer) => {
        deepgramClient?.sendAudio(chunk);
        acousticProcessor?.processAudioChunk(chunk);
      });

      deepgramClient.onTranscript((transcript: string) => {
        mainWindow?.webContents.send('transcript', transcript);
        agentProcessor?.processTranscript(transcript);
      });

      agentProcessor?.onScores((scores) => {
        mainWindow?.webContents.send('scores', scores);
      });

      await audioCapture.start();
      await deepgramClient.connect();
      acousticProcessor?.startProcessing();
    } catch (error) {
      console.error('Failed to start recording:', error);
      mainWindow?.webContents.send('error', String(error));
    }
  });

  ipcMain.handle('stop-recording', async () => {
    await audioCapture?.stop();
    await deepgramClient?.disconnect();
    acousticProcessor?.stopProcessing();
    audioCapture = null;
    deepgramClient = null;
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  await audioCapture?.stop();
  await deepgramClient?.disconnect();
  acousticProcessor?.stopProcessing();
});
