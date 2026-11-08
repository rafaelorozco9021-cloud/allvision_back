import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Optional, Inject } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { MetricsService } from '../metrics/metrics.service';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('AllExceptionsFilter');

  constructor(
    @Optional() @Inject(MetricsService) private readonly metrics?: MetricsService,
  ) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exception instanceof HttpException ? exception.message : 'Internal server error';

    this.logger.error(`${status} - ${message} - ${request.url}`);
    this.metrics?.recordError(request.url, status, 0);

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}
