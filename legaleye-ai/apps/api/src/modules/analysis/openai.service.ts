import { Injectable } from '@nestjs/common'

@Injectable()
export class OpenAIService {
  async complete(prompt: string, _options: Record<string, any>): Promise<string> {
    const normalizedPrompt = prompt.toLowerCase()

    if (normalizedPrompt.includes('extract legal clauses')) {
      return JSON.stringify([])
    }

    return JSON.stringify({
      severity: 'LOW',
      riskReason: 'No issues detected.',
      suggestion: 'No action needed.',
    })
  }
}
