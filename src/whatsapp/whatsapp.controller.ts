import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  Res,
  Logger as NestLogger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { WhatsappService } from './whatsapp.service';
import { WhatsappBroadcastService } from './services/whatsapp-broadcast.service';
import { WhatsappSubscriber } from './whatsapp.entity';
import { SubscribeDto } from './dto/subscribe.dto';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('whatsapp')
@Controller('whatsapp')
export class WhatsappController {
  private readonly logger = new NestLogger(WhatsappController.name);

  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly broadcastService: WhatsappBroadcastService,
  ) {}

  @Post('subscribe')
  @Public()
  @ApiOperation({ summary: 'Suscribirse con consentimiento explicito' })
  @ApiResponse({ status: 201, description: 'Suscriptor guardado' })
  async subscribe(
    @Body() dto: SubscribeDto,
    @Req() req: Request,
  ): Promise<WhatsappSubscriber> {
    const ip = req.ip || req.socket?.remoteAddress || '';
    const userAgent = String(req.headers['user-agent'] || '');
    return this.whatsappService.subscribe(dto, ip, userAgent);
  }

  @Post('unsubscribe')
  @Public()
  @ApiOperation({ summary: 'Darse de baja del canal de WhatsApp' })
  @ApiResponse({ status: 200, description: 'Suscriptor eliminado' })
  async unsubscribe(@Body() dto: UnsubscribeDto): Promise<void> {
    await this.whatsappService.unsubscribe(dto.phoneNumber);
  }

  @Post('unsubscribe-email')
  @Public()
  @ApiOperation({ summary: 'Darse de baja del correo mediante token' })
  @ApiResponse({ status: 200, description: 'Consentimiento de correo retirado' })
  async unsubscribeEmail(@Body('token') token: string): Promise<{ ok: boolean }> {
    return { ok: await this.whatsappService.unsubscribeByToken(token) };
  }

  @Get('subscribers')
  @ApiOperation({ summary: 'Listar todos los suscriptores' })
  @ApiResponse({ status: 200, description: 'Lista de suscriptores' })
  async getSubscribers(): Promise<WhatsappSubscriber[]> {
    return this.whatsappService.getSubscribers();
  }

  @Get('subscribers/export')
  @ApiOperation({ summary: 'Exportar correos con consentimiento (CSV)' })
  @ApiResponse({ status: 200, description: 'CSV con correos autorizados' })
  async exportSubscribers(@Res() res: Response): Promise<void> {
    const rows = await this.whatsappService.getEmailMarketingSubscribers();
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['email', 'name', 'phone_number', 'consent_at', 'policy_version', 'unsubscribe_token'];
    const lines = [header.join(',')];
    for (const r of rows) {
      lines.push([
        escape(r.email),
        escape(r.name),
        escape(r.phone_number),
        escape(r.consent_at),
        escape(r.policy_version),
        escape(r.unsubscribe_token),
      ].join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="allvision-suscriptores.csv"');
    res.send(lines.join('\n'));
  }

  @Post('send-news')
  @ApiOperation({ summary: 'Enviar noticia a un numero o a todos' })
  @ApiResponse({ status: 201, description: 'Resultado del envio' })
  async sendNews(
    @Body('title') title: string,
    @Body('summary') summary: string,
    @Body('link') link: string,
    @Body('imageUrl') imageUrl?: string,
    @Body('phoneNumber') phoneNumber?: string,
  ): Promise<{ success: number; failed: number; detail?: string }> {
    if (phoneNumber) {
      const sent = await this.whatsappService.sendNewsMessage(
        phoneNumber,
        title,
        summary,
        link,
        imageUrl,
      );
      return {
        success: sent ? 1 : 0,
        failed: sent ? 0 : 1,
        detail: sent ? 'Mensaje entregado a WhatsApp' : 'Evolution API rechazo el envio',
      };
    }
    return this.whatsappService.broadcastToSubscribers(title, summary, link, imageUrl);
  }

  @Post('broadcast/run')
  @ApiOperation({ summary: 'Disparar el ciclo de difusion ahora' })
  @ApiResponse({ status: 201, description: 'Ciclo ejecutado' })
  async runBroadcast() {
    await this.broadcastService.broadcastTrending();
    return { ok: true, message: 'Ciclo de difusion ejecutado' };
  }
}
