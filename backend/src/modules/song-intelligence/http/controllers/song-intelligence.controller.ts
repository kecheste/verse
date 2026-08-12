import { Controller, Post, Get, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/auth.guard';
import { SongIntelligenceService } from '../../application/services/song-intelligence.service';

export class AnalyzeSongDto {
  versionId: string;
  analyzer: string;
}

@ApiTags('Song Intelligence')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/songs/:songId/analyze')
export class SongIntelligenceController {
  constructor(private readonly songIntelligenceService: SongIntelligenceService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Queue a song for intelligence analysis' })
  async analyzeSong(@Param('songId') songId: string, @Body() dto: AnalyzeSongDto) {
    const data = await this.songIntelligenceService.queueAnalysis(songId, dto.versionId, dto.analyzer);
    return { data };
  }

  @Get()
  @ApiOperation({ summary: 'Get intelligence analysis results for a song' })
  async getAnalysisResults(@Param('songId') songId: string) {
    const data = await this.songIntelligenceService.getAnalysisResults(songId);
    return { data };
  }
}
