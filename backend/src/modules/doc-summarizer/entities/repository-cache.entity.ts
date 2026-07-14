import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * RepositoryCache Entity
 *
 * Stores metadata about scanned repositories and their documentation
 * Used to batch-process multiple files from the same repo
 */
@Entity('repository_caches')
@Index(['repositoryUrl'], { unique: true })
export class RepositoryCache {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Repository URL (GitHub, GitLab, Gitea, etc.)
   */
  @Column()
  repositoryUrl: string;

  /**
   * Last commit hash processed
   * Used to detect if repo has new changes
   */
  @Column({ nullable: true })
  lastCommitHash: string | null;

  /**
   * Total number of documentation files found in repository
   */
  @Column({ default: 0 })
  docFileCount: number;

  /**
   * List of documentation files in the repository
   * (README, docs/, wiki entries, etc.)
   */
  @Column({ type: 'simple-array', default: '{}' })
  docFilePaths: string[];

  /**
   * Number of summaries generated for this repository
   */
  @Column({ default: 0 })
  summarizedFileCount: number;

  /**
   * Repository metadata from Git API
   * (description, topics, stars, etc.)
   */
  @Column({ type: 'jsonb', default: {} })
  repositoryMetadata: Record<string, any>;

  /**
   * Scan status: 'pending', 'in_progress', 'completed', 'failed'
   */
  @Column({ default: 'pending' })
  scanStatus: 'pending' | 'in_progress' | 'completed' | 'failed';

  /**
   * Error message if scan failed
   */
  @Column({ nullable: true })
  lastError: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  /**
   * Last time this repository was scanned for documentation
   */
  @Column({ nullable: true })
  lastScannedAt: Date | null;
}
