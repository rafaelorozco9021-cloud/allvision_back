import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOkResponse } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { QualityReportService } from './services/quality-report.service';

@ApiTags('Quality ISO 25000')
@Controller('quality')
@Public()
export class QualityController {
  constructor(private readonly report: QualityReportService) {}

  @Get('report')
  @ApiOkResponse({ description: 'ISO/IEC 25000 quality report' })
  async reportFull() {
    return this.report.fullReport();
  }

  @Get('product')
  async product() {
    return this.report.product();
  }

  @Get('data')
  async data() {
    return this.report.data();
  }

  @Get('use')
  async use() {
    return this.report.use();
  }

  @Get('thresholds')
  async thresholds() {
    return this.report.thresholds();
  }
}
