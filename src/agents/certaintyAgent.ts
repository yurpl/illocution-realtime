import { BaseAgent } from './baseAgent';

export class CertaintyAgent extends BaseAgent {
  async analyze(transcript: string, acousticDescription: string): Promise<number> {
    const prompt = `You are analyzing a candidate's certainty and confidence level during a behavioral interview.

Job Description/Rubric:
${this.rubric}

Transcript excerpt: "${transcript}"

Acoustic features: ${acousticDescription}

Assess how CERTAIN and CONFIDENT they are in their responses. Consider:
- Use of hedging words ("maybe", "I think", "probably") vs. definitive statements
- Confidence in their tone and delivery
- Clarity and decisiveness
- Certainty markers in both text and acoustic features

Respond with ONLY a number from 0-100 representing their certainty level. 0 = very uncertain/hesitant, 100 = extremely certain and confident.`;

    const response = await this.callLLM(prompt);
    return this.extractScore(response);
  }
}

