import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class EthioSignatureService {
  private readonly logger = new Logger(EthioSignatureService.name);
  private readonly appSecret: string;

  constructor(private config: ConfigService) {
    this.appSecret = this.config.get<string>('ETHIO_APP_SECRET') || '';
  }

  generateSignature(params: Record<string, string>): string {
    const sortedKeys = Object.keys(params).sort();
    const signString = sortedKeys
      .map((key) => `${key}=${params[key]}`)
      .join('&');

    const signature = crypto
      .createHmac('sha256', this.appSecret)
      .update(signString)
      .digest('hex')
      .toUpperCase();

    return signature;
  }

  verifySignature(params: Record<string, string>, receivedSignature: string): boolean {
    const computed = this.generateSignature(params);
    const isValid = crypto.timingSafeEqual(
      Buffer.from(computed),
      Buffer.from(receivedSignature),
    );

    if (!isValid) {
      this.logger.warn('Signature verification failed');
    }

    return isValid;
  }

  generateRequestSignature(
    method: string,
    path: string,
    timestamp: string,
    body: string,
  ): string {
    const signString = `${method}\n${path}\n${timestamp}\n${body}`;
    return crypto
      .createHmac('sha256', this.appSecret)
      .update(signString)
      .digest('base64');
  }
}
