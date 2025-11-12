import { Body, Controller, Get, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ImportsService } from './imports.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

@ApiTags('imports')
@ApiBearerAuth()
@Controller('imports')
export class ImportsController {
  constructor(private readonly svc: ImportsService) {}

  @Get('health')
  health() {
    return this.svc.health();
  }

  @Post('csv')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        accountId: { type: 'string' },
        mapping: { type: 'string', description: 'JSON mapping for generic CSV' },
      },
      required: ['file', 'accountId'],
    },
  })
  importCsv(
    @UploadedFile() file: Express.Multer.File,
    @Body('accountId') accountId: string,
    @Body('mapping') mapping: string | undefined,
    @CurrentUser() user?: { sub: string },
  ) {
    const mapObj = mapping ? JSON.parse(mapping) : undefined;
    return this.svc.importCsvFile({ file, accountId, mapping: mapObj }, user?.sub!);
  }
}
