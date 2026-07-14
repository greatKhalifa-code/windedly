import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

/**
 * CreateSummaryDto
 *
 * DTO for creating a documentation summary
 */
export class CreateSummaryDto {
  /**
   * Repository URL (optional)
   * If provided, summary is associated with this repository
   * Example: https://github.com/stellar/stellar-core
   */
  @IsOptional()
  @IsUrl()
  repositoryUrl?: string;

  /**
   * Source file path within the repository or upload
   * Example: README.md, docs/getting-started.md
   */
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  sourcePath: string;

  /**
   * Raw documentation content to summarize
   * Can be Markdown, HTML, plain text, or reStructuredText
   */
  @IsNotEmpty()
  @IsString()
  @MinLength(50)
  @MaxLength(1000000) // 1MB limit
  sourceContent: string;

  /**
   * Optional AI model to use for summarization
   * Supported: 'gpt-4', 'gpt-3.5-turbo', 'claude-3-sonnet', 'claude-3-opus'
   * Defaults to 'gpt-4'
   */
  @IsOptional()
  @IsString()
  aiModel?: string;
}
