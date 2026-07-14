import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

/**
 * ScanRepositoryDto
 *
 * DTO for scanning and summarizing an entire repository's documentation
 */
export class ScanRepositoryDto {
  /**
   * Repository URL to scan
   * Supports: GitHub, GitLab, Gitea, and other Git hosts
   * Example: https://github.com/stellar/stellar-core
   */
  @IsNotEmpty()
  @IsUrl()
  repositoryUrl: string;

  /**
   * Optional AI model to use for summarization
   * Supported: 'gpt-4', 'gpt-3.5-turbo', 'claude-3-sonnet', 'claude-3-opus'
   * Defaults to 'gpt-4'
   */
  @IsOptional()
  @IsString()
  aiModel?: string;

  /**
   * Optional GitHub/GitLab personal access token
   * Required for private repositories
   */
  @IsOptional()
  @IsString()
  accessToken?: string;

  /**
   * Optional branch or tag to scan (defaults to main/master)
   */
  @IsOptional()
  @IsString()
  branch?: string;
}
