import { Controller, Post, Get, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/auth.guard';
import { SongIntelligenceService } from '../../application/services/song-intelligence.service';
import { QueryAnalysisDto } from '../dto/query-analysis.dto';
import { SuggestChordDto, SuggestRhymeDto, SuggestLineDto } from '../dto/intelligence.dto';
export class AnalyzeSongDto {
  versionId: string;
  analyzer: string;
}

@ApiTags('Song Intelligence')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('songs/:songId')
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

  @Post('suggest-chord')
  @ApiOperation({ summary: 'Suggest next chord based on musical context' })
  async suggestChord(@Param('songId') songId: string, @Body() dto: SuggestChordDto) {
    const data = await this.songIntelligenceService.suggestChord(songId, dto);
    return { data };
  }

  @Post('rhymes')
  @ApiOperation({ summary: 'Suggest rhymes for a given word' })
  async suggestRhyme(@Param('songId') songId: string, @Body() dto: SuggestRhymeDto) {
    const data = await this.songIntelligenceService.suggestRhyme(songId, dto);
    return { data };
  }

  @Post('suggest-line')
  @ApiOperation({ summary: 'Suggest alternative lines or rewrites' })
  async suggestLine(@Param('songId') songId: string, @Body() dto: SuggestLineDto) {
    const data = await this.songIntelligenceService.suggestLine(songId, dto);
    return { data };
  }
}
