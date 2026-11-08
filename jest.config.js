module.exports = {
  rootDir: __dirname,
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/common/metrics/**/*.ts',
    'src/ranking/services/viral-ranking.service.ts',
    'src/news/services/deduplication.service.ts',
    'src/news/services/category-classifier.ts',
    'src/news/services/story-cluster.service.ts',
    'src/scraper/services/summary.service.ts',
    'src/common/guards/api-key.guard.ts',
  ],
  coverageThreshold: {
    global: {
      lines: 70,
      functions: 70,
      branches: 60,
      statements: 70,
    },
  },
};
