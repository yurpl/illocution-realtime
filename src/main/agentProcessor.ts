import { EventEmitter } from 'events';
import { EmotionAgent } from '../agents/emotionAgent';
import { CommitmentAgent } from '../agents/commitmentAgent';
import { SentimentAgent } from '../agents/sentimentAgent';
import { CertaintyAgent } from '../agents/certaintyAgent';
import { AgentScores } from '../agents/baseAgent';

export class AgentProcessor extends EventEmitter {
  private rubric: string;
  private emotionAgent: EmotionAgent;
  private commitmentAgent: CommitmentAgent;
  private sentimentAgent: SentimentAgent;
  private certaintyAgent: CertaintyAgent;
  
  private transcriptBuffer: string[] = [];
  private acousticFeatures: string = '';
  private currentScores: AgentScores = {
    emotion: 0,
    commitment: 0,
    sentiment: 0,
    certainty: 0,
  };
  
  private processingQueue: string[] = [];
  private isProcessing = false;
  private readonly PROCESS_INTERVAL_MS = 8000;
  private readonly MIN_TRANSCRIPT_LENGTH = 50;
  private lastProcessedHash: string = '';
  private scoreCache: Map<string, AgentScores> = new Map();

  constructor(rubric: string) {
    super();
    this.rubric = rubric;
    this.emotionAgent = new EmotionAgent(rubric);
    this.commitmentAgent = new CommitmentAgent(rubric);
    this.sentimentAgent = new SentimentAgent(rubric);
    this.certaintyAgent = new CertaintyAgent(rubric);
    
    this.startProcessingLoop();
  }

  setRubric(rubric: string) {
    this.rubric = rubric;
    this.emotionAgent.setRubric(rubric);
    this.commitmentAgent.setRubric(rubric);
    this.sentimentAgent.setRubric(rubric);
    this.certaintyAgent.setRubric(rubric);
  }

  setAcousticFeatures(description: string) {
    this.acousticFeatures = description;
  }

  processTranscript(transcript: string) {
    this.transcriptBuffer.push(transcript);
    
    if (this.transcriptBuffer.length > 10) {
      this.transcriptBuffer.shift();
    }
    
    const combined = this.transcriptBuffer.join(' ');
    if (combined.length >= this.MIN_TRANSCRIPT_LENGTH) {
      this.processingQueue.push(combined);
    }
  }

  private startProcessingLoop() {
    setInterval(() => {
      if (!this.isProcessing && this.processingQueue.length > 0) {
        this.processNext();
      }
    }, this.PROCESS_INTERVAL_MS);
  }

  private async processNext() {
    if (this.processingQueue.length === 0 || this.isProcessing) return;
    
    this.isProcessing = true;
    const transcript = this.processingQueue.shift();
    
    if (!transcript || transcript.length < this.MIN_TRANSCRIPT_LENGTH) {
      this.isProcessing = false;
      return;
    }

    const transcriptHash = this.simpleHash(transcript);
    if (transcriptHash === this.lastProcessedHash) {
      this.isProcessing = false;
      return;
    }

    const cacheKey = `${transcriptHash}-${this.acousticFeatures}`;
    const cached = this.scoreCache.get(cacheKey);
    if (cached) {
      this.currentScores = cached;
      this.emit('scores', this.currentScores);
      this.isProcessing = false;
      return;
    }

    try {
      const [emotion, commitment, sentiment, certainty] = await Promise.all([
        this.emotionAgent.analyze(transcript, this.acousticFeatures),
        this.commitmentAgent.analyze(transcript, this.acousticFeatures),
        this.sentimentAgent.analyze(transcript, this.acousticFeatures),
        this.certaintyAgent.analyze(transcript, this.acousticFeatures),
      ]);

      this.currentScores = {
        emotion,
        commitment,
        sentiment,
        certainty,
      };

      this.scoreCache.set(cacheKey, this.currentScores);
      if (this.scoreCache.size > 50) {
        const firstKey = this.scoreCache.keys().next().value;
        if (firstKey !== undefined) {
          this.scoreCache.delete(firstKey);
        }
      }

      this.lastProcessedHash = transcriptHash;
      this.emit('scores', this.currentScores);
    } catch (error) {
      console.error('Error processing agents:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString();
  }

  onScores(callback: (scores: AgentScores) => void) {
    this.on('scores', callback);
  }
}

