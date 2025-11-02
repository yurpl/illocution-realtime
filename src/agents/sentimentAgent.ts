import { BaseAgent } from './baseAgent';

export class SentimentAgent extends BaseAgent {
  async analyze(transcript: string, acousticDescription: string): Promise<number> {
    const prompt = `You are analyzing a candidate's sentiment and positivity during a behavioral interview.

Job Description/Rubric:
${this.rubric}

Transcript excerpt: "${transcript}"

Acoustic features: ${acousticDescription}

Assess how EXCITED and POSITIVE they come across. Consider:
- Positive vs. negative language
- Enthusiasm and energy in their responses
- Optimistic outlook
- Overall positive demeanor

Respond with ONLY a number from 0-100 representing their excitement and positivity level. 0 = negative/low energy, 100 = extremely excited and positive.`;

    const response = await this.callLLM(prompt);
    return this.extractScore(response);
  }
}

