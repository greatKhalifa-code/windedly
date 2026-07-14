import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { DocumentationSummary } from '../entities/documentation-summary.entity';
import { RepositoryCache } from '../entities/repository-cache.entity';

/**
 * DocSummarizerService
 *
 * Core service for Windedly's documentation summarization engine.
 *
 * Responsibilities:
 * 1. Ingest documentation from multiple sources (GitHub, URLs, uploads)
 * 2. Generate AI-powered summaries using LLMs
 * 3. Cache results and invalidate on source changes
 * 4. Extract keywords and build knowledge graphs
 */
@Injectable()
export class DocSummarizerService {
  private readonly logger = new Logger(DocSummarizerService.name);

  constructor(
    @InjectRepository(DocumentationSummary)
    private readonly summaryRepository: Repository<DocumentationSummary>,
    @InjectRepository(RepositoryCache)
    private readonly cacheRepository: Repository<RepositoryCache>,
  ) {}

  /**
   * Summarize a single documentation source
   *
   * @param repositoryUrl - URL to the repository (or null for uploaded docs)
   * @param sourcePath - Path to the documentation file
   * @param sourceContent - Raw documentation content
   * @param aiModel - LLM model to use (e.g., 'gpt-4', 'claude-3-sonnet')
   *
   * @returns Cached or newly generated summary
   */
  async summarizeDocumentation(
    repositoryUrl: string | null,
    sourcePath: string,
    sourceContent: string,
    aiModel: string = 'gpt-4',
  ): Promise<DocumentationSummary> {
    const sourceHash = this.hashContent(sourceContent);
    const sourceLength = Buffer.byteLength(sourceContent, 'utf8');

    this.logger.log(
      `Summarizing documentation: ${repositoryUrl || 'uploaded'}/${sourcePath} (${sourceLength} bytes)`,
    );

    // Check if we already have a valid summary for this source
    const existingSummary = await this.summaryRepository.findOne({
      where: {
        repositoryUrl: repositoryUrl || null,
        sourcePath,
        sourceHash,
      },
    });

    if (existingSummary && existingSummary.isValid) {
      this.logger.log(`Using cached summary for ${sourcePath}`);
      return existingSummary;
    }

    // If source has changed (hash mismatch), invalidate old summaries
    if (existingSummary) {
      existingSummary.isValid = false;
      await this.summaryRepository.save(existingSummary);
    }

    // Generate new summary using LLM
    const summary = await this.generateSummaryWithAI(
      sourceContent,
      aiModel,
    );

    const keywords = this.extractKeywords(sourceContent, summary);
    const readTimeMinutes = Math.ceil(summary.split(/\s+/).length / 200); // Assume 200 words/minute

    // Store the new summary
    const newSummary = this.summaryRepository.create({
      repositoryUrl: repositoryUrl || null,
      sourcePath,
      sourceHash,
      sourceLength,
      summary,
      keywordsTags: keywords,
      estimatedReadTimeMinutes: readTimeMinutes,
      aiModel,
      metadata: {
        sourceWordCount: sourceContent.split(/\s+/).length,
        summaryWordCount: summary.split(/\s+/).length,
        compressionRatio: (
          (1 - summary.length / sourceContent.length) *
          100
        ).toFixed(1),
      },
      isValid: true,
    });

    return this.summaryRepository.save(newSummary);
  }

  /**
   * Scan a repository for documentation files and summarize them
   *
   * @param repositoryUrl - GitHub/GitLab URL
   * @param aiModel - LLM model to use
   *
   * @returns Array of generated summaries
   */
  async scanAndSummarizeRepository(
    repositoryUrl: string,
    aiModel: string = 'gpt-4',
  ): Promise<DocumentationSummary[]> {
    this.logger.log(`Starting repository scan: ${repositoryUrl}`);

    // Check cache status
    let repoCache = await this.cacheRepository.findOne({
      where: { repositoryUrl },
    });

    if (!repoCache) {
      repoCache = this.cacheRepository.create({
        repositoryUrl,
        scanStatus: 'in_progress',
      });
    } else {
      repoCache.scanStatus = 'in_progress';
    }

    await this.cacheRepository.save(repoCache);

    try {
      // In production, this would:
      // 1. Clone or fetch repository
      // 2. Find documentation files (README, docs/, wiki, etc.)
      // 3. Extract and summarize each file
      // 4. Build knowledge graph linking related docs

      // For now, placeholder implementation
      const summaries: DocumentationSummary[] = [];

      repoCache.scanStatus = 'completed';
      repoCache.summarizedFileCount = summaries.length;
      repoCache.lastScannedAt = new Date();

      await this.cacheRepository.save(repoCache);

      return summaries;
    } catch (error) {
      repoCache.scanStatus = 'failed';
      repoCache.lastError = error.message;
      await this.cacheRepository.save(repoCache);
      throw error;
    }
  }

  /**
   * Get all summaries for a repository
   */
  async getRepositorySummaries(
    repositoryUrl: string,
  ): Promise<DocumentationSummary[]> {
    return this.summaryRepository.find({
      where: { repositoryUrl, isValid: true },
      order: { updatedAt: 'DESC' },
    });
  }

  /**
   * Search documentation summaries by keyword
   */
  async searchSummaries(query: string, limit: number = 10) {
    return this.summaryRepository
      .createQueryBuilder('summary')
      .where('summary.isValid = :isValid', { isValid: true })
      .andWhere('summary.summary ILIKE :query OR summary.keywordsTags::text ILIKE :query', {
        query: `%${query}%`,
      })
      .orderBy('summary.updatedAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * Generate AI summary using LLM
   *
   * In production, this integrates with:
   * - OpenAI API (GPT-4, GPT-3.5-turbo)
   * - Anthropic API (Claude)
   * - Open-source models (via Ollama, HuggingFace)
   */
  private async generateSummaryWithAI(
    content: string,
    aiModel: string,
  ): Promise<string> {
    // PLACEHOLDER: In production, this calls an LLM API
    // For now, return a simple extraction-based summary

    const lines = content.split('\n').filter((l) => l.trim());
    const sections = lines.slice(0, Math.ceil(lines.length / 3)).join('\n');

    return `
## Summary

${sections}

**Note**: This is a placeholder. In production, this uses AI (${aiModel}) to generate intelligent, context-aware summaries.
    `.trim();
  }

  /**
   * Extract keywords from documentation
   */
  private extractKeywords(content: string, summary: string): string[] {
    const commonStopwords = new Set([
      'the',
      'a',
      'an',
      'and',
      'or',
      'but',
      'in',
      'on',
      'at',
      'to',
      'for',
      'of',
      'with',
      'by',
      'from',
    ]);

    const words = content
      .toLowerCase()
      .match(/\b[\w-]+\b/g)
      ?.filter(
        (w) =>
          w.length > 3 && !commonStopwords.has(w) && !/^\d+$/.test(w),
      ) || [];

    // Frequency-based keyword extraction
    const freqMap = new Map<string, number>();
    words.forEach((w) => {
      freqMap.set(w, (freqMap.get(w) || 0) + 1);
    });

    return Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([word]) => word);
  }

  /**
   * Hash content for cache validation
   */
  private hashContent(content: string): string {
    return crypto.createHash('sha256').update(content).digest('hex');
  }
}
