import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { SplitSheetsRepository } from '../repositories/split-sheets.repository';
import { SplitSheet, SplitSheetStatus } from '../schemas/split-sheet.schema';
import { UpdateSplitSheetDto } from '../dto/update-split-sheet.dto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class SplitSheetsService {
  constructor(
    private readonly splitSheetsRepository: SplitSheetsRepository,
    @InjectQueue('exports') private readonly exportsQueue: Queue,
  ) {}

  async getOrCreateBySongId(songId: string, workspaceId: string): Promise<SplitSheet> {
    let sheet = await this.splitSheetsRepository.findBySongId(songId);
    if (!sheet) {
      sheet = await this.splitSheetsRepository.create({
        songId: new Types.ObjectId(songId),
        workspaceId: new Types.ObjectId(workspaceId),
        status: SplitSheetStatus.DRAFT,
        participants: [],
      });
    }
    return sheet;
  }

  async updateParticipants(songId: string, dto: UpdateSplitSheetDto): Promise<SplitSheet> {
    const sheet = await this.splitSheetsRepository.findBySongId(songId);
    if (!sheet) {
      throw new NotFoundException('Split sheet not found for this song');
    }

    if (sheet.status === SplitSheetStatus.LOCKED) {
      throw new ForbiddenException('Split sheet is locked and cannot be modified');
    }

    const totalPercentage = dto.participants.reduce((sum, p) => sum + p.percentage, 0);
    if (totalPercentage !== 100) {
      throw new BadRequestException('Percentages must total exactly 100');
    }

    const participants = dto.participants.map(p => ({
      userId: new Types.ObjectId(p.userId),
      percentage: p.percentage,
      confirmedAt: undefined, // Reset confirmation on change
    }));

    const updated = await this.splitSheetsRepository.update(sheet._id, {
      $set: { participants }
    });

    return updated!;
  }

  async confirmParticipation(songId: string, userId: string): Promise<SplitSheet> {
    const sheet = await this.splitSheetsRepository.findBySongId(songId);
    if (!sheet) {
      throw new NotFoundException('Split sheet not found');
    }

    if (sheet.status === SplitSheetStatus.LOCKED) {
      throw new ForbiddenException('Split sheet is already locked');
    }

    const participantIndex = sheet.participants.findIndex(p => p.userId.toString() === userId);
    if (participantIndex === -1) {
      throw new ForbiddenException('User is not a participant in this split sheet');
    }

    sheet.participants[participantIndex].confirmedAt = new Date();

    const updated = await this.splitSheetsRepository.update(sheet._id, {
      $set: { participants: sheet.participants }
    });

    return updated!;
  }

  async lockSplitSheet(songId: string, userId: string): Promise<SplitSheet> {
    const sheet = await this.splitSheetsRepository.findBySongId(songId);
    if (!sheet) {
      throw new NotFoundException('Split sheet not found');
    }

    if (sheet.status === SplitSheetStatus.LOCKED) {
      return sheet; // Already locked
    }

    const unconfirmed = sheet.participants.some(p => !p.confirmedAt);
    if (unconfirmed) {
      throw new BadRequestException('All participants must confirm before locking');
    }

    const updated = await this.splitSheetsRepository.update(sheet._id, {
      $set: {
        status: SplitSheetStatus.LOCKED,
        lockedAt: new Date(),
        lockedBy: new Types.ObjectId(userId),
      }
    });

    return updated!;
  }

  async requestExport(songId: string, userId: string, workspaceId: string): Promise<void> {
    const sheet = await this.splitSheetsRepository.findBySongId(songId);
    if (!sheet) {
      throw new NotFoundException('Split sheet not found');
    }

    await this.exportsQueue.add('export-split-sheet-pdf', {
      songId,
      workspaceId,
      userId,
      splitSheetId: sheet._id.toString(),
    });
  }
}
