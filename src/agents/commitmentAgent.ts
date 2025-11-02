import { BaseAgent } from './baseAgent';

export class CommitmentAgent extends BaseAgent {
  async analyze(transcript: string, acousticDescription: string): Promise<number> {
    const prompt = `You are analyzing a candidate's authenticity and commitment level during a behavioral interview. Your goal is to detect if they are being genuine or "bullshitting."

Job Description/Rubric:
${this.rubric}

Transcript excerpt: "${transcript}"

Acoustic features: ${acousticDescription}

Assess their COMMITMENT and AUTHENTICITY. Look for:
- Specific, detailed examples vs. vague generalizations
- Consistency in their narrative
- Confidence in their statements (vs. uncertainty that suggests fabrication)
- Natural flow vs. rehearsed or scripted responses
- Evidence of real experience vs. theoretical knowledge

Signs of bullshitting:
- Vague, generic statements
- Contradictions
- Excessive hedging or uncertainty
- Overly polished but shallow responses

Respond with ONLY a number from 0-100 representing their authenticity/commitment level. 0 = clearly bullshitting, 100 = completely genuine and committed.`;

    const response = await this.callLLM(prompt);
    return this.extractScore(response);
  }
}

