import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SplitSheetsService } from '../services/split-sheets.service';
import { UpdateSplitSheetDto } from '../dto/update-split-sheet.dto';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';

@ApiTags('Split Sheets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/songs/:songId/split-sheet')
export class SplitSheetsController {
  constructor(private readonly splitSheetsService: SplitSheetsService) {}

  @Get()
  @ApiOperation({ summary: 'Get split sheet for a song' })
  async getSplitSheet(@Param('songId') songId: string, @Req() req: any) {
    // Assuming workspaceId is in req from some interceptor or we look it up.
    // For now we'll just extract it from the song or assume the user has access.
    // In a real app we'd have a WorkspaceGuard checking this.
    const workspaceId = req.user.workspaceId; // Dummy, should be verified in a real setup
    const data = await this.splitSheetsService.getOrCreateBySongId(songId, workspaceId);
    return { data };
  }

  @Patch()
  @ApiOperation({ summary: 'Update split sheet participants' })
  async updateParticipants(
    @Param('songId') songId: string,
    @Body() dto: UpdateSplitSheetDto,
  ) {
    const data = await this.splitSheetsService.updateParticipants(songId, dto);
    return { data };
  }

  @Post('confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm participation in split sheet' })
  async confirmParticipation(@Param('songId') songId: string, @Req() req: any) {
    const userId = req.user.sub;
    const data = await this.splitSheetsService.confirmParticipation(songId, userId);
    return { data };
  }

  @Post('lock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Lock the split sheet' })
  async lockSplitSheet(@Param('songId') songId: string, @Req() req: any) {
    const userId = req.user.sub;
    const data = await this.splitSheetsService.lockSplitSheet(songId, userId);
    return { data };
  }

  @Post('export')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Export split sheet to PDF' })
  async exportSplitSheet(@Param('songId') songId: string, @Req() req: any) {
    const userId = req.user.sub;
    const workspaceId = req.user.workspaceId; // Dummy
    await this.splitSheetsService.requestExport(songId, userId, workspaceId);
    return { message: 'Export job queued' };
  }
}
