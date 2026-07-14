import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocSummarizerService } from './services/doc-summarizer.service';
import { DocSummarizerController } from './doc-summarizer.controller';
import { DocumentationSummary } from './entities/documentation-summary.entity';
import { RepositoryCache } from './entities/repository-cache.entity';

/**
 * DocumentationSummarizerModule
 *
 * Core feature: AI-powered documentation summarization
 *
 * Windedly's primary mission is to reduce developer friction in Web3 onboarding
 * by condensing long, sprawling documentation into digestible summaries.
 *
 * This module provides:
 * - Documentation ingestion (from URLs, uploaded files, or repository scans)
 * - AI-powered summarization (LLM-based digest generation)
 * - Cache management (reuse summaries across requests)
 * - Knowledge graph building (link related documentation sections)
 */
@Module({
  imports: [TypeOrmModule.forFeature([DocumentationSummary, RepositoryCache])],
  controllers: [DocSummarizerController],
  providers: [DocSummarizerService],
  exports: [DocSummarizerService],
})
export class DocSummarizerModule {}
