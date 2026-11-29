import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateDocumentDto {
  @ApiProperty({ example: 'API Design Notes' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ example: '# API Design\n\nNotes on the REST API architecture...' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: 'Project UUID this document belongs to' })
  @IsUUID()
  projectId: string;
}
