import OpenAI from 'openai';
import { EventEmitter } from 'events';

export interface AgentScores {
  emotion: number;
  commitment: number;
  sentiment: number;
  certainty: number;
}

export abstract class BaseAgent extends EventEmitter {
  protected openai: OpenAI;
  protected rubric: string;
  protected model: string;

  constructor(rubric: string, model: string = 'gpt-4o') {
    super();
    this.rubric = rubric;
    this.model = model;
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    });
  }

  setRubric(rubric: string) {
    this.rubric = rubric;
  }

  abstract analyze(
    transcript: string,
    acousticDescription: string
  ): Promise<number>;

  protected async callLLM(prompt: string): Promise<string> {
    try {
      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert behavioral interviewer analyst. Provide concise, accurate assessments.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 200,
      });

      return response.choices[0]?.message?.content || '0';
    } catch (error) {
      console.error(`Error calling LLM for ${this.constructor.name}:`, error);
      return '0';
    }
  }

  protected extractScore(response: string): number {
    const match = response.match(/\d+/);
    if (match) {
      const score = parseInt(match[0], 10);
      return Math.max(0, Math.min(100, score));
    }
    return 0;
  }
}

