import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';
import { EventEmitter } from 'events';

export class DeepgramClient extends EventEmitter {
  private client: any;
  private connection: any = null;
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
    this.client = createClient(apiKey);
  }

  async connect() {
    try {
      this.connection = this.client.listen.live({
        model: 'nova-2',
        language: 'en-US',
        smart_format: true,
        interim_results: true,
        endpointing: 300,
      });

      this.connection.on(LiveTranscriptionEvents.Open, () => {
        console.log('Deepgram connection opened');
      });

      this.connection.on(LiveTranscriptionEvents.Transcript, (data: any) => {
        const transcript = data.channel?.alternatives?.[0]?.transcript;
        if (transcript && data.is_final) {
          this.emit('transcript', transcript);
        }
      });

      this.connection.on(LiveTranscriptionEvents.Error, (error: any) => {
        console.error('Deepgram error:', error);
      });

      this.connection.on(LiveTranscriptionEvents.Close, () => {
        console.log('Deepgram connection closed');
      });
    } catch (error) {
      console.error('Failed to connect to Deepgram:', error);
      throw error;
    }
  }

  sendAudio(chunk: Buffer) {
    if (this.connection && this.connection.getReadyState() === 1) {
      this.connection.send(chunk);
    }
  }

  async disconnect() {
    if (this.connection) {
      this.connection.finish();
      this.connection = null;
    }
  }

  onTranscript(callback: (transcript: string) => void) {
    this.on('transcript', callback);
  }
}

