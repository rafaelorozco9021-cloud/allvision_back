import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewsEntity } from '../../news/entities/news.entity';
import { QualityThresholds } from '../quality-thresholds';

@Injectable()
export class UseQualityService {
  constructor(
    @InjectRepository(NewsEntity)
    private readonly repo: Repository<NewsEntity>,
  ) {}

  async evaluate() {
    const reps = await this.repo.find({ where: { active: true, isRepresentative: true }, take: 5000 });
    const total = reps.length;
    if (total === 0) {
      return {
        total: 0,
        effectiveness: 0,
        satisfaction: 0,
        freedomOfRisk: 1,
        contextCoverage: 0,
        levels: { effectiveness: 'fail', satisfaction: 'fail', freedomOfRisk: 'pass', contextCoverage: 'fail' },
        thresholds: QualityThresholds,
      };
    }

    const withCoverage = reps.filter((n) => n.clusterId && n.sourceCount > 0).length;
    const withScore = reps.filter((n) => n.viralScore >= QualityThresholds.viralScoreMin && n.viralScore <= QualityThresholds.viralScoreMax).length;
    const effectiveness = withScore / total;

    const withSummary = reps.filter((n) => n.summary && n.summary.trim().length > 0).length;
    const withoutDefect = reps.filter((n) => !this.hasTitleDefect(n.title)).length;
    const satisfaction = (withSummary + withoutDefect) / (total * 2);

    const freedomOfRisk = withoutDefect / total;

    const withCategory = reps.filter((n) => n.category && n.category !== 'generales').length;
    const contextCoverage = withCategory / total;

    const level = (v: number, th: number) => (v >= th ? 'pass' : 'fail');
    return {
      total,
      effectiveness: Math.round(effectiveness * 10000) / 10000,
      satisfaction: Math.round(satisfaction * 10000) / 10000,
      freedomOfRisk: Math.round(freedomOfRisk * 10000) / 10000,
      contextCoverage: Math.round(contextCoverage * 10000) / 10000,
      levels: {
        effectiveness: level(effectiveness, QualityThresholds.dataAccuracyMin),
        satisfaction: level(satisfaction, QualityThresholds.dataCompletenessMin),
        freedomOfRisk: level(freedomOfRisk, 1 - QualityThresholds.titleDefectMax),
        contextCoverage: level(contextCoverage, 0.5),
      },
      thresholds: QualityThresholds,
    };
  }

  private hasTitleDefect(title: string): boolean {
    if (!title) return true;
    const t = title.trim();
    if (t.length < 10) return true;
    if (/here'?s? (a )?thinking|let'?s? break|we need to|the user wants|as an ai|my task/i.test(t)) return true;
    if (/```|^\s*[\[\*#]/.test(t)) return true;
    if (/([áéíóú])\1/.test(t)) return true;
    if (/([a-záéíóúñ])\1{2,}/.test(t)) return true;
    if (/\b(\w{2,})\s+\1\b/i.test(t)) return true;
    return false;
  }
}
