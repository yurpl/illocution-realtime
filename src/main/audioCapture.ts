import { spawn } from 'child_process';
import { EventEmitter } from 'events';

export class AudioCapture extends EventEmitter {
  private ffmpegProcess: any = null;
  private isCapturing = false;

  async start() {
    if (this.isCapturing) return;

    this.isCapturing = true;
    
    const ffmpegArgs = [
      '-f', 'avfoundation',
      '-i', ':0',
      '-acodec', 'pcm_s16le',
      '-ar', '16000',
      '-ac', '1',
      '-f', 's16le',
      'pipe:1'
    ];

    this.ffmpegProcess = spawn('ffmpeg', ffmpegArgs, {
      stdio: ['ignore', 'pipe', 'pipe']
    });

    this.ffmpegProcess.stdout.on('data', (chunk: Buffer) => {
      if (this.isCapturing) {
        this.emit('audioChunk', chunk);
      }
    });

    this.ffmpegProcess.stderr.on('data', (data: Buffer) => {
      console.error('FFmpeg error:', data.toString());
    });

    this.ffmpegProcess.on('error', (error: Error) => {
      console.error('FFmpeg spawn error:', error);
      this.isCapturing = false;
    });

    this.ffmpegProcess.on('exit', (code: number) => {
      console.log('FFmpeg exited with code:', code);
      this.isCapturing = false;
    });
  }

  async stop() {
    if (!this.isCapturing) return;
    
    this.isCapturing = false;
    
    if (this.ffmpegProcess) {
      this.ffmpegProcess.kill('SIGTERM');
      this.ffmpegProcess = null;
    }
  }

  onAudioChunk(callback: (chunk: Buffer) => void) {
    this.on('audioChunk', callback);
  }
}

