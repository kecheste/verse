import { Test, TestingModule } from '@nestjs/testing';
import { SplitSheetsController } from './split-sheets.controller';

describe('SplitSheetsController', () => {
  let controller: SplitSheetsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SplitSheetsController],
    }).compile();

    controller = module.get<SplitSheetsController>(SplitSheetsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
