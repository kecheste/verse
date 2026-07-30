import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { StorageService, BUCKETS } from '../../storage/services/storage.service';

@ApiTags('Uploads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(private readonly storageService: StorageService) {}

  @Post('file')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Upload a file directly to storage' })
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const objectName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const isAudio = file.mimetype.startsWith('audio/');
    const bucket = isAudio ? BUCKETS.AUDIO : BUCKETS.ATTACHMENTS;

    await this.storageService.uploadFile(bucket, objectName, file.buffer, file.mimetype);

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(bucket, objectName);

    return {
      objectName,
      bucket,
      mimeType: file.mimetype,
      size: file.size,
      originalName: file.originalname,
      downloadUrl,
    };
  }
}
