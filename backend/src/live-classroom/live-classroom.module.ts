import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LiveClassroomService } from './live-classroom.service';
import { LiveClassroomController } from './live-classroom.controller';
import { LiveClassroomGateway } from './live-classroom.gateway';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') || 'super-secret',
        signOptions: { expiresIn: '1d' },
      }),
    }),
  ],
  controllers: [LiveClassroomController],
  providers: [LiveClassroomService, LiveClassroomGateway],
  exports: [LiveClassroomService],
})
export class LiveClassroomModule {}
