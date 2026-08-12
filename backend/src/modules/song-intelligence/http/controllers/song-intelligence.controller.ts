import { Controller, Post, Get, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/auth.guard';
import { SongIntelligenceService } from '../../application/services/song-intelligence.service';
import { QueryAnalysisDto } from '../dto/query-analysis.dto';

export class AnalyzeSongDto {
  versionId: string;
  analyzer: string;
}

@ApiTags('Song Intelligence')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/songs/:songId')
export class SongIntelligenceController {
  constructor(private readonly songIntelligenceService: SongIntelligenceService) {}

  @Post('analyze')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Queue a song for intelligence analysis' })
  async analyzeSong(@Param('songId') songId: string, @Body() dto: AnalyzeSongDto) {
    const data = await this.songIntelligenceService.queueAnalysis(songId, dto.versionId, dto.analyzer);
    return { data };
  }

  @Get('analysis')
  @ApiOperation({ summary: 'Get intelligence analysis results for a song' })
  async getAnalysisResults(@Param('songId') songId: string, @Query() query: QueryAnalysisDto) {
    const data = await this.songIntelligenceService.getAnalysisResults(songId, query);
    return { data };
  }

  @Get('analysis/:analysisId')
  @ApiOperation({ summary: 'Get a specific analysis result by ID' })
  async getAnalysisResultById(@Param('songId') songId: string, @Param('analysisId') analysisId: string) {
    const data = await this.songIntelligenceService.getAnalysisResultById(analysisId);
    return { data };
  }

  @Get('insights')
  @ApiOperation({ summary: 'Get intelligence insights for a song with filtering' })
  async getInsights(@Param('songId') songId: string, @Query() query: QueryAnalysisDto) {
    const data = await this.songIntelligenceService.getInsights(songId, query);
    return { data };
  }
}
