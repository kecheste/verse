import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { SplitSheetsService } from './services/split-sheets.service';
import { SplitSheetsController } from './controllers/split-sheets.controller';
import { SplitSheet, SplitSheetSchema } from './schemas/split-sheet.schema';
import { SplitSheetsRepository } from './repositories/split-sheets.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SplitSheet.name, schema: SplitSheetSchema },
    ]),
    BullModule.registerQueue({
      name: 'exports',
    }),
  ],
  controllers: [SplitSheetsController],
  providers: [SplitSheetsService, SplitSheetsRepository],
  exports: [SplitSheetsService],
})
export class SplitSheetsModule {}
