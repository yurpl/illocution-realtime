import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  onAudioChunk: (callback: (chunk: ArrayBuffer) => void) => {
    ipcRenderer.on('audio-chunk', (_event, data) => callback(data));
  },
  onTranscript: (callback: (transcript: string) => void) => {
    ipcRenderer.on('transcript', (_event, data) => callback(data));
  },
  onScores: (callback: (scores: any) => void) => {
    ipcRenderer.on('scores', (_event, data) => callback(data));
  },
  startRecording: () => ipcRenderer.invoke('start-recording'),
  stopRecording: () => ipcRenderer.invoke('stop-recording'),
  setRubric: (rubric: string) => ipcRenderer.invoke('set-rubric', rubric),
});

