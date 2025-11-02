import { BaseAgent } from './baseAgent';

export class EmotionAgent extends BaseAgent {
  async analyze(transcript: string, acousticDescription: string): Promise<number> {
    const prompt = `You are analyzing a candidate's emotional engagement and care level during a behavioral interview.

Job Description/Rubric:
${this.rubric}

Transcript excerpt: "${transcript}"

Acoustic features: ${acousticDescription}

Assess how much the candidate CARES about the topics discussed and shows GENUINE EXCITEMENT. Consider:
- Enthusiasm in their voice and word choice
- Emotional investment in their responses
- Passion for the subject matter
- Authentic interest vs. surface-level engagement

Respond with ONLY a number from 0-100 representing their emotional engagement and care level. 0 = no care/excitement, 100 = extremely passionate and engaged.`;

    const response = await this.callLLM(prompt);
    return this.extractScore(response);
  }
}

