import { Test, TestingModule } from '@nestjs/testing';
import { SplitSheetsController } from './split-sheets.controller';
import { SplitSheetsService } from '../services/split-sheets.service';

describe('SplitSheetsController', () => {
  let controller: SplitSheetsController;

  const mockSplitSheetsService = {
    getOrCreateBySongId: jest.fn(),
    updateParticipants: jest.fn(),
    confirmParticipation: jest.fn(),
    lockSplitSheet: jest.fn(),
    requestExport: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SplitSheetsController],
      providers: [
        {
          provide: SplitSheetsService,
          useValue: mockSplitSheetsService,
        },
      ],
    }).compile();

    controller = module.get<SplitSheetsController>(SplitSheetsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
