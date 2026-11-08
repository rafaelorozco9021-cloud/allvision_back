import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewsEntity } from '../../news/entities/news.entity';
import { QualityThresholds } from '../quality-thresholds';

@Injectable()
export class DataQualityService {
  constructor(
    @InjectRepository(NewsEntity)
    private readonly repo: Repository<NewsEntity>,
  ) {}

  async evaluate() {
    const total = await this.repo.count({ where: { active: true } });
    if (total === 0) {
      return {
        total: 0,
        completeness: 0,
        accuracy: 0,
        consistency: 0,
        uniqueness: 1,
        levels: { completeness: 'fail', accuracy: 'fail', consistency: 'fail', uniqueness: 'pass' },
        thresholds: QualityThresholds,
      };
    }

    const news = await this.repo.find({ where: { active: true }, take: 5000 });

    const withTitle = news.filter((n) => n.title && n.title.trim().length > 0).length;
    const withSummary = news.filter((n) => n.summary && n.summary.trim().length > 0).length;
    const withUrl = news.filter((n) => n.url && n.url.trim().length > 0).length;
    const withPublished = news.filter((n) => n.publishedAt instanceof Date || n.publishedAt).length;
    const completeness = (withTitle + withSummary + withUrl + withPublished) / (total * 4);

    const withoutTitleDefect = news.filter((n) => !this.hasTitleDefect(n.title)).length;
    const accuracy = withoutTitleDefect / total;

    const withCanonical = news.filter((n) => n.canonicalUrl && n.canonicalUrl.trim().length > 0).length;
    const withSource = news.filter((n) => n.source && n.source.trim().length > 0).length;
    const consistency = (withCanonical + withSource) / (total * 2);

    const urls = news.map((n) => (n.canonicalUrl || '').split('?')[0].split('#')[0].toLowerCase());
    const unique = new Set(urls).size;
    const uniqueness = unique / total;

    const level = (value: number, threshold: number) => (value >= threshold ? 'pass' : 'fail');
    return {
      total,
      completeness: Math.round(completeness * 10000) / 10000,
      accuracy: Math.round(accuracy * 10000) / 10000,
      consistency: Math.round(consistency * 10000) / 10000,
      uniqueness: Math.round(uniqueness * 10000) / 10000,
      levels: {
        completeness: level(completeness, QualityThresholds.dataCompletenessMin),
        accuracy: level(accuracy, QualityThresholds.dataAccuracyMin),
        consistency: level(consistency, QualityThresholds.dataConsistencyMin),
        uniqueness: level(uniqueness, QualityThresholds.dataUniquenessMin),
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
