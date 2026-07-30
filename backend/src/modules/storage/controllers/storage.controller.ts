import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { StorageService } from '../services/storage.service';
import { PresignedUrlRequestDto } from '../dto/storage.dto';

@ApiTags('Storage')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('presigned-url')
  @ApiOperation({ summary: 'Generate a presigned upload URL for S3/MinIO' })
  async getPresignedUrl(@Body() dto: PresignedUrlRequestDto) {
    const objectName = `${Date.now()}-${dto.fileName}`;
    const uploadUrl = await this.storageService.getPresignedUploadUrl(dto.bucket, objectName);
    return {
      uploadUrl,
      objectName,
      bucket: dto.bucket,
    };
  }
}
