import { IsString, IsOptional, IsEmail, IsBoolean, Equals, Matches, MaxLength } from 'class-validator';

export class SubscribeDto {
  @IsString()
  @Matches(/^\+?[0-9\s()-]{10,20}$/, { message: 'Número de teléfono inválido' })
  phoneNumber: string;

  @IsOptional()
  @IsEmail({}, { message: 'Correo electrónico inválido' })
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @Equals(true, { message: 'Debes aceptar recibir noticias por WhatsApp' })
  whatsappConsent: boolean;

  @IsBoolean()
  emailConsent: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  policyVersion?: string;
}
