import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * DocumentationSummary Entity
 *
 * Stores summaries of documentation sources (README.md, API docs, guides, etc.)
 * Each summary is cached to avoid re-processing the same documentation
 */
@Entity('documentation_summaries')
@Index(['repositoryUrl', 'sourceHash'], { unique: true })
@Index(['createdAt'])
export class DocumentationSummary {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Repository URL (e.g., https://github.com/org/repo)
   * Null if documentation is uploaded/embedded
   */
  @Column({ nullable: true })
  repositoryUrl: string | null;

  /**
   * Source file/path (README.md, docs/guide.md, etc.)
   */
  @Column()
  sourcePath: string;

  /**
   * Hash of the original documentation
   * Used to detect if source has changed (invalidate cache)
   */
  @Column()
  sourceHash: string;

  /**
   * Length of the original documentation (in bytes)
   */
  @Column()
  sourceLength: number;

  /**
   * AI-generated summary
   * Condensed, digestible version of the original doc
   */
  @Column({ type: 'text' })
  summary: string;

  /**
   * Key concepts extracted from the documentation
   * Used for search and knowledge graph building
   */
  @Column({ type: 'simple-array', nullable: true })
  keywordsTags: string[];

  /**
   * Estimate of reading time for the summary (in minutes)
   */
  @Column()
  estimatedReadTimeMinutes: number;

  /**
   * Model used for summarization (e.g., "gpt-4", "claude-3-sonnet")
   * Tracks which LLM generated this summary
   */
  @Column()
  aiModel: string;

  /**
   * Metadata about the summarization process
   * Includes tokens used, confidence scores, etc.
   */
  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  /**
   * Whether the summary is still current
   * Set to false if source documentation has been updated
   */
  @Column({ default: true })
  isValid: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
