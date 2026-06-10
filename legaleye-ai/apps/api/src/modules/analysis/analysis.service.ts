import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'
import { OpenAIService } from './openai.service'
import { VectorStoreService } from './vector-store.service'
import { Queue } from 'bullmq'
import { InjectQueue } from '@nestjs/bullmq'
import { RedisService } from '../../shared/redis/redis.service'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { AnalysisCompletedEvent } from './events/analysis-completed.event'

interface Clause {
  name: string
  content: string
  start: number
  end: number
}

interface Finding {
  clauseName: string
  severity: string
  originalText: string
  suggestion: string
  riskReason: string
  lineNumber: number | null
}

@Injectable()
export class AnalysisService {
  private readonly logger = new Logger(AnalysisService.name)

  constructor(
    private prisma: PrismaService,
    private openAI: OpenAIService,
    private vectorStore: VectorStoreService,
    @InjectQueue('analysis') private analysisQueue: Queue,
    private redis: RedisService,
    private eventEmitter: EventEmitter2,
  ) {}

  async startAnalysis(contractId: string, userId: string) {
    this.logger.log(`Starting analysis for contract ${contractId}`)

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true, role: true },
    })

    if (!user) throw new BadRequestException('User not found')
    if (user.credits < 1 && user.role === 'FREE') {
      throw new BadRequestException('Insufficient credits. Upgrade to Pro plan.')
    }

    await this.prisma.contract.update({
      where: { id: contractId },
      data: { status: 'PROCESSING' },
    })

    const job = await this.analysisQueue.add(
      'analyze',
      { contractId, userId },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: true,
        timeout: 120000,
      },
    )

    await this.redis.setex(`analysis:${contractId}`, 3600, job.id)

    return { jobId: job.id, status: 'queued' }
  }

  async processAnalysis(contractId: string, userId: string) {
    const startTime = Date.now()
    this.logger.log(`Processing analysis for contract ${contractId}`)

    try {
      const contract = await this.prisma.contract.findUnique({
        where: { id: contractId },
        select: { extractedText: true, title: true, originalUrl: true },
      })

      if (!contract?.extractedText) {
        throw new Error('Contract text not found')
      }

      const clauses = await this.extractClauses(contract.extractedText)

      await this.prisma.$transaction(
        clauses.map((clause) =>
          this.prisma.clause.create({
            data: {
              contractId,
              name: clause.name,
              content: clause.content,
              startPosition: clause.start,
              endPosition: clause.end,
              isRisky: false,
            },
          }),
        ),
      )

      const similarContracts = await this.vectorStore.searchSimilar(contract.extractedText, 5)

      const findings: Finding[] = []
      let totalRiskScore = 0

      for (const clause of clauses) {
        const analysis = await this.analyzeClauseWithRAG(clause.content, clause.name, similarContracts)

        findings.push(analysis)

        if (analysis.severity === 'HIGH') totalRiskScore += 25
        else if (analysis.severity === 'MEDIUM') totalRiskScore += 10
        else if (analysis.severity === 'LOW') totalRiskScore += 5
      }

      const overallRisk = this.calculateOverallRisk(totalRiskScore)
      const recommendedAction = this.getRecommendedAction(overallRisk, findings)

      const analysis = await this.prisma.analysis.create({
        data: {
          contractId,
          overallRisk,
          summary: this.generateSummary(findings),
          recommendedAction,
          processingTimeMs: Date.now() - startTime,
          costInCredits: 1,
          findings: {
            create: findings.map((f) => ({
              clauseName: f.clauseName,
              severity: f.severity,
              originalText: f.originalText,
              suggestion: f.suggestion,
              riskReason: f.riskReason,
              lineNumber: f.lineNumber,
            })),
          },
        },
      })

      await this.prisma.user.update({
        where: { id: userId },
        data: { credits: { decrement: 1 } },
      })

      await this.prisma.contract.update({
        where: { id: contractId },
        data: {
          status: 'COMPLETED',
          riskScore: totalRiskScore,
          processedAt: new Date(),
        },
      })

      this.eventEmitter.emit('analysis.completed', new AnalysisCompletedEvent(contractId, userId, analysis))

      await this.redis.setex(`analysis:result:${contractId}`, 86400, JSON.stringify(analysis))

      this.logger.log(`Analysis completed in ${Date.now() - startTime}ms`)
      return analysis
    } catch (error: any) {
      this.logger.error(`Analysis failed: ${error.message}`, error.stack)

      await this.prisma.contract.update({
        where: { id: contractId },
        data: { status: 'FAILED' },
      })

      throw error
    }
  }

  private async extractClauses(text: string): Promise<Clause[]> {
    const prompt = `
      Extract legal clauses from the following contract text.
      Return as JSON array with objects: { name: string, content: string, start: number, end: number }
      
      Clause types to identify:
      - Indemnification
      - Limitation of Liability
      - Termination
      - Governing Law
      - Confidentiality
      - Non-Compete
      - Intellectual Property
      - Payment Terms
      - Warranty
      - Force Majeure
      
      Contract text:
      ${text.substring(0, 8000)}
    `

    const response = await this.openAI.complete(prompt, {
      temperature: 0.3,
      maxTokens: 2000,
      responseFormat: 'json',
    })

    return JSON.parse(response)
  }

  private async analyzeClauseWithRAG(
    clauseText: string,
    clauseName: string,
    similarContracts: any[],
  ): Promise<Finding> {
    const ragContext = similarContracts
      .map((c) => `Example: ${c.metadata?.risk_level ?? 'UNKNOWN'} risk clause - ${String(c.text).substring(0, 500)}`)
      .join('\n\n')

    const prompt = `
      You are a legal AI assistant. Analyze this ${clauseName} clause and identify risks.
      
      Similar cases from database:
      ${ragContext}
      
      Clause text:
      "${clauseText}"
      
      Respond with JSON:
      {
        "severity": "LOW|MEDIUM|HIGH|CRITICAL",
        "riskReason": "Why this is risky (max 100 words)",
        "suggestion": "Suggested fix or alternative wording (max 150 words)"
      }
    `

    const response = await this.openAI.complete(prompt, {
      temperature: 0.2,
      maxTokens: 1000,
      responseFormat: 'json',
    })

    const result = JSON.parse(response)

    return {
      clauseName,
      severity: result.severity,
      originalText: clauseText.substring(0, 500),
      suggestion: result.suggestion,
      riskReason: result.riskReason,
      lineNumber: null,
    }
  }

  private calculateOverallRisk(score: number): string {
    if (score >= 75) return 'CRITICAL'
    if (score >= 50) return 'HIGH'
    if (score >= 25) return 'MEDIUM'
    return 'LOW'
  }

  private getRecommendedAction(overallRisk: string, findings: Finding[]): string {
    const highRiskFindings = findings.filter((f) => f.severity === 'HIGH' || f.severity === 'CRITICAL')

    if (overallRisk === 'CRITICAL') {
      return `DO NOT SIGN. Critical risks found in ${highRiskFindings.length} clauses. Consult with legal counsel immediately.`
    }

    if (overallRisk === 'HIGH') {
      return `Proceed with caution. Request modifications for high-risk contract language in ${highRiskFindings.length} clauses.`
    }

    if (overallRisk === 'MEDIUM') {
      return `Review the highlighted clauses and seek clarification on the issues noted by the AI assistant.`
    }

    return 'This contract is low risk based on the AI review, but please verify key terms before signing.'
  }

  private generateSummary(findings: Finding[]) {
    return findings
      .slice(0, 5)
      .map((finding) => `${finding.clauseName}: ${finding.severity}`).join('\n')
  }
}
