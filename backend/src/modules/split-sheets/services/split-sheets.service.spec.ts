import { Test, TestingModule } from '@nestjs/testing';
import { SplitSheetsService } from './split-sheets.service';

describe('SplitSheetsService', () => {
  let service: SplitSheetsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SplitSheetsService],
    }).compile();

    service = module.get<SplitSheetsService>(SplitSheetsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
