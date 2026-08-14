import { Test, TestingModule } from '@nestjs/testing';
import { SplitSheetsService } from './split-sheets.service';
import { SplitSheetsRepository } from '../repositories/split-sheets.repository';
import { getQueueToken } from '@nestjs/bullmq';

describe('SplitSheetsService', () => {
  let service: SplitSheetsService;

  const mockSplitSheetsRepository = {
    findBySongId: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  const mockQueue = {
    add: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SplitSheetsService,
        {
          provide: SplitSheetsRepository,
          useValue: mockSplitSheetsRepository,
        },
        {
          provide: getQueueToken('exports'),
          useValue: mockQueue,
        },
      ],
    }).compile();

    service = module.get<SplitSheetsService>(SplitSheetsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
