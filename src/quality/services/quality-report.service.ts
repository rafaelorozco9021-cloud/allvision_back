import { Injectable } from '@nestjs/common';
import { DataQualityService } from './data-quality.service';
import { ProductQualityService } from './product-quality.service';
import { UseQualityService } from './use-quality.service';
import { QualityThresholds } from '../quality-thresholds';

@Injectable()
export class QualityReportService {
  constructor(
    private readonly dataSvc: DataQualityService,
    private readonly productSvc: ProductQualityService,
    private readonly useSvc: UseQualityService,
  ) {}

  async fullReport() {
    const [data, product, use] = await Promise.all([
      this.dataSvc.evaluate(),
      Promise.resolve(this.productSvc.evaluate()),
      this.useSvc.evaluate(),
    ]);
    const allPass =
      Object.values(data.levels).every((l) => l === 'pass') &&
      Object.values(use.levels).every((l) => l === 'pass') &&
      product.timeBehaviour.level === 'pass' &&
      product.faultTolerance.level === 'pass' &&
      product.availability.level === 'pass';
    return {
      generatedAt: new Date().toISOString(),
      standard: 'ISO/IEC 25000:2014 SQuaRE',
      models: {
        productQuality: 'ISO/IEC 25010:2011',
        qualityInUse: 'ISO/IEC 25022:2016',
        productMeasurement: 'ISO/IEC 25023:2016',
        dataQuality: 'ISO/IEC 25024:2015',
      },
      overall: allPass ? 'pass' : 'fail',
      product,
      data,
      use,
      thresholds: QualityThresholds,
    };
  }

  product() {
    return this.productSvc.evaluate();
  }

  async data() {
    return this.dataSvc.evaluate();
  }

  async use() {
    return this.useSvc.evaluate();
  }

  thresholds() {
    return QualityThresholds;
  }
}
