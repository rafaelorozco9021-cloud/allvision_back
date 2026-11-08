import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsEntity } from '../news/entities/news.entity';
import { MetricsService } from '../common/metrics/metrics.service';
import { QualityController } from './quality.controller';
import { DataQualityService } from './services/data-quality.service';
import { ProductQualityService } from './services/product-quality.service';
import { UseQualityService } from './services/use-quality.service';
import { QualityReportService } from './services/quality-report.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([NewsEntity])],
  controllers: [QualityController],
  providers: [
    MetricsService,
    DataQualityService,
    ProductQualityService,
    UseQualityService,
    QualityReportService,
  ],
  exports: [MetricsService, DataQualityService, ProductQualityService, UseQualityService, QualityReportService],
})
export class QualityModule {}
