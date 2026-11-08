import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class QualityInterceptor implements NestInterceptor {
  constructor(private readonly metrics: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const start = Date.now();
    const path = req.route?.path || req.path || req.url || 'unknown';
    return next.handle().pipe(
      tap({
        next: () => {
          this.metrics.record({
            method: req.method,
            path,
            status: res.statusCode,
            durationMs: Date.now() - start,
            timestamp: Date.now(),
          });
        },
        error: (err) => {
          const status = err?.status || 500;
          this.metrics.record({
            method: req.method,
            path,
            status,
            durationMs: Date.now() - start,
            timestamp: Date.now(),
          });
        },
      }),
    );
  }
}
