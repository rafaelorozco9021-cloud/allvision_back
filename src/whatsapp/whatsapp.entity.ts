import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('whatsapp_subscribers')
export class WhatsappSubscriber {
  @PrimaryColumn()
  phone_number: string;

  @Column({ default: '' })
  email: string;

  @Column({ default: '' })
  name: string;

  @Column({ type: 'text', default: '' })
  categories: string;

  @Column({ default: 1 })
  opt_in: number;

  @Column()
  subscribed_at: Date;

  @Column({ default: '' })
  last_message_sent: string;

  /** Ids de noticias ya enviadas, para no repetir. */
  @Column({ type: 'text', default: '' })
  sent_news_ids: string;

  @Column({ type: 'timestamptz', nullable: true })
  last_sent_at: Date | null;

  /** Consentimiento explicito para recibir correos de marketing. */
  @Column({ default: 0 })
  email_opt_in: number;

  /** Momento exacto en que se otorgo el consentimiento. */
  @Column({ type: 'timestamptz', nullable: true })
  consent_at: Date | null;

  /** IP desde la que se envio el formulario (prueba del consentimiento). */
  @Column({ default: '' })
  consent_ip: string;

  /** User-Agent del navegador (prueba del consentimiento). */
  @Column({ type: 'text', default: '' })
  consent_user_agent: string;

  /** Version de la politica de privacidad aceptada. */
  @Column({ default: '' })
  policy_version: string;

  /** Token para darse de baja del correo con un clic. */
  @Column({ type: 'varchar', nullable: true })
  unsubscribe_token: string | null;
}