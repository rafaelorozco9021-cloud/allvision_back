# ISO/IEC 25000 — División de Medición de Calidad

Sistema: AllVision (NestJS + Vue 3)
Norma base: ISO/IEC 25000:2014 SQuaRE

## Modelos cubiertos

- **25010:2011** — Calidad del producto (8 características)
- **25022:2016** — Calidad en uso (efectividad, satisfacción, libertad de riesgo, cobertura de contexto)
- **25023:2016** — Medición de la calidad del producto (tiempo, tolerancia a fallos, disponibilidad)
- **25024:2015** — Calidad de los datos (completitud, exactitud, consistencia, unicidad)

Endpoint: `GET /quality/report` (público, `@Public()`)

## Umbrales configurables

Definidos en `src/quality/quality-thresholds.ts`:

```ts
responseTimeP95Ms: 800
errorRateMax: 0.05
availabilityMin: 0.99
dataCompletenessMin: 0.95
dataAccuracyMin: 0.95
dataConsistencyMin: 0.98
dataUniquenessMin: 0.99
clusterPrecisionMin: 0.85
dedupThreshold: 0.85
titleDefectMax: 0.02
```

## Métricas implementadas

### Producto (25023/25010)
- Latencia p50/p95/max por path (ventana 1000 muestras) vía `MetricsService`
- Tasa de error 4xx/5xx, disponibilidad `1-errorRate`
- Interceptador global `QualityInterceptor` registra cada request
- Filtro global `AllExceptionsFilter` registra errores para métricas

### Datos (25024)
- Completitud: titulo+summary+url+publishedAt presentes
- Exactitud: sin defectos de titular (markdown, repetición, razonamiento IA)
- Consistencia: canonicalUrl + source presentes
- Unicidad: URLs canónicas únicas / total

### Uso (25022)
- Efectividad: representantes con viralScore 0-100 válido
- Satisfacción: summary presente + sin defectos
- Libertad de riesgo: sin defectos en titulares
- Cobertura de contexto: categoría != generales

## Cobertura de pruebas

Jest configurado en `jest.config.js` con umbrales globales:
- statements 70%, functions 70%, branches 60%, lines 70%

Tests:
- `metrics.service.spec.ts` — percentiles, errorRate
- `viral-ranking.service.spec.ts` — score 0-100, recencia, multi-fuente
- `deduplication.service.spec.ts` — Jaro-Winkler 0.85
- `category-classifier.spec.ts` — reglas temáticas
- `summary.service.spec.ts` — truncado, boilerplate, entidades
- `story-cluster.service.spec.ts` — normalización, tokens, sameStory
- `api-key.guard.spec.ts` — seguridad default-deny
- `quality-report.service.spec.ts` — estructura SQuaRE

Comandos:
```bash
npm test
npm run test:cov
npm run build
```

## Endpoints

- `GET /quality/report` — reporte completo SQuaRE
- `GET /quality/product` — calidad del producto
- `GET /quality/data` — calidad de datos
- `GET /quality/use` — calidad en uso
- `GET /quality/thresholds` — umbrales vigentes
