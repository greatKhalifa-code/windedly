import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { DocSummarizerService } from './services/doc-summarizer.service';
import { CreateSummaryDto } from './dto/create-summary.dto';
import { ScanRepositoryDto } from './dto/scan-repository.dto';

/**
 * DocSummarizerController
 *
 * REST API endpoints for Windedly's documentation summarization
 *
 * Windedly reduces Web3 developer friction by:
 * - Ingesting long, complex documentation
 * - Using AI to generate digestible summaries
 * - Accelerating "time-to-hello-world" for external developers
 */
@Controller('api/v1/summaries')
export class DocSummarizerController {
  private readonly logger = new Logger(DocSummarizerController.name);

  constructor(private readonly docSummarizerService: DocSummarizerService) {}

  /**
   * POST /api/v1/summaries
   *
   * Create a summary of documentation content
   *
   * @body {CreateSummaryDto} - Repository URL, source path, content, optional AI model
   * @returns {DocumentationSummary} - Generated or cached summary
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createSummary(@Body() createSummaryDto: CreateSummaryDto) {
    this.logger.log(
      `Creating summary for: ${createSummaryDto.repositoryUrl || 'uploaded'}/${createSummaryDto.sourcePath}`,
    );

    const summary = await this.docSummarizerService.summarizeDocumentation(
      createSummaryDto.repositoryUrl || null,
      createSummaryDto.sourcePath,
      createSummaryDto.sourceContent,
      createSummaryDto.aiModel || 'gpt-4',
    );

    return {
      status: 'success',
      data: summary,
    };
  }

  /**
   * POST /api/v1/summaries/scan
   *
   * Scan a GitHub/GitLab repository and summarize all documentation files
   *
   * @body {ScanRepositoryDto} - Repository URL, optional AI model
   * @returns {DocumentationSummary[]} - Array of generated summaries
   */
  @Post('scan')
  @HttpCode(HttpStatus.CREATED)
  async scanRepository(@Body() scanRepositoryDto: ScanRepositoryDto) {
    this.logger.log(`Scanning repository: ${scanRepositoryDto.repositoryUrl}`);

    const summaries = await this.docSummarizerService.scanAndSummarizeRepository(
      scanRepositoryDto.repositoryUrl,
      scanRepositoryDto.aiModel || 'gpt-4',
    );

    return {
      status: 'success',
      data: summaries,
      message: `Scanned and summarized ${summaries.length} documentation files`,
    };
  }

  /**
   * GET /api/v1/summaries/repository/:url
   *
   * Get all summaries for a specific repository
   *
   * @param url - Repository URL (URL-encoded)
   * @returns {DocumentationSummary[]} - Array of summaries for the repository
   */
  @Get('repository/:url')
  async getRepositorySummaries(@Param('url') url: string) {
    const repositoryUrl = decodeURIComponent(url);
    this.logger.log(`Fetching summaries for repository: ${repositoryUrl}`);

    const summaries =
      await this.docSummarizerService.getRepositorySummaries(repositoryUrl);

    return {
      status: 'success',
      data: summaries,
      count: summaries.length,
    };
  }

  /**
   * GET /api/v1/summaries/search
   *
   * Search documentation summaries by keyword
   *
   * @query {string} q - Search query
   * @query {number} limit - Maximum results (default: 10, max: 100)
   * @returns {DocumentationSummary[]} - Matching summaries
   */
  @Get('search')
  async searchSummaries(
    @Query('q') query: string,
    @Query('limit') limit: string = '10',
  ) {
    if (!query || query.trim().length === 0) {
      return {
        status: 'error',
        message: 'Search query required',
      };
    }

    const maxLimit = Math.min(parseInt(limit, 10) || 10, 100);
    this.logger.log(`Searching summaries: "${query}" (limit: ${maxLimit})`);

    const results = await this.docSummarizerService.searchSummaries(
      query,
      maxLimit,
    );

    return {
      status: 'success',
      data: results,
      count: results.length,
      query,
    };
  }

  /**
   * GET /api/v1/summaries/health
   *
   * Health check endpoint for the Documentation Summarizer service
   *
   * @returns {object} - Service status
   */
  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'documentation-summarizer',
      message:
        'Windedly Documentation Summarizer is running and ready to reduce your developer friction!',
    };
  }
}
