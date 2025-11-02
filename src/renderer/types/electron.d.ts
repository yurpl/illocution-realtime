export interface ElectronAPI {
  onAudioChunk: (callback: (chunk: ArrayBuffer) => void) => void;
  onTranscript: (callback: (transcript: string) => void) => void;
  onScores: (callback: (scores: AgentScores) => void) => void;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  setRubric: (rubric: string) => Promise<void>;
}

export interface AgentScores {
  emotion: number;
  commitment: number;
  sentiment: number;
  certainty: number;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

