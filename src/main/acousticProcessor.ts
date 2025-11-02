import { spawn } from 'child_process';
import { EventEmitter } from 'events';
import path from 'path';

export class AcousticProcessor extends EventEmitter {
  private pythonProcess: any = null;
  private buffer: Buffer[] = [];
  private processingInterval: NodeJS.Timeout | null = null;
  private readonly CHUNK_DURATION_MS = 5000;
  private readonly SAMPLE_RATE = 16000;
  private readonly BYTES_PER_SAMPLE = 2;

  constructor() {
    super();
  }

  processAudioChunk(chunk: Buffer) {
    this.buffer.push(chunk);
  }

  startProcessing() {
    if (this.processingInterval) return;

    this.processingInterval = setInterval(() => {
      if (this.buffer.length === 0) return;

      const audioData = Buffer.concat(this.buffer);
      this.buffer = [];

      const expectedBytes = this.CHUNK_DURATION_MS * this.SAMPLE_RATE * this.BYTES_PER_SAMPLE / 1000;
      if (audioData.length < expectedBytes * 0.5) {
        return;
      }

      this.extractFeatures(audioData).then((result) => {
        if (result) {
          this.emit('features', result);
        }
      }).catch((error) => {
        console.error('Acoustic processing error:', error);
      });
    }, this.CHUNK_DURATION_MS);
  }

  stopProcessing() {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
    this.buffer = [];
  }

  private async extractFeatures(audioData: Buffer): Promise<{ features: any; description: string } | null> {
    return new Promise((resolve, reject) => {
      const scriptPath = path.join(__dirname, '../../python/acoustic_features.py');
      const projectRoot = path.join(__dirname, '../../');
      
      // Use uv to run Python script with the virtual environment
      const command = 'uv';
      const args = ['run', 'python', scriptPath];
      
      const pythonProcess = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        cwd: projectRoot
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data: Buffer) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data: Buffer) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code: number) => {
        if (code !== 0) {
          reject(new Error(`Python process exited with code ${code}: ${stderr}`));
          return;
        }

        try {
          const result = JSON.parse(stdout);
          if (result.error) {
            reject(new Error(result.error));
          } else {
            resolve(result);
          }
        } catch (error) {
          reject(new Error(`Failed to parse Python output: ${stdout}`));
        }
      });

      pythonProcess.on('error', (error: Error) => {
        reject(error);
      });

      pythonProcess.stdin.write(audioData);
      pythonProcess.stdin.end();
    });
  }

  onFeatures(callback: (result: { features: any; description: string }) => void) {
    this.on('features', callback);
  }
}

