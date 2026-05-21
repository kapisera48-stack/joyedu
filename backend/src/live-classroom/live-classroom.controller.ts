import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LiveClassroomService } from './live-classroom.service';
import { CreateSessionDto } from './dto/live-classroom.dto';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Live Classroom')
@Controller('live-classroom')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class LiveClassroomController {
  constructor(private service: LiveClassroomService) {}

  @Post('sessions')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Create a live classroom session' })
  async createSession(@CurrentUser() user: JwtPayload, @Body() dto: CreateSessionDto) {
    return this.service.createSession(user.sub, dto);
  }

  @Post('sessions/:id/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start a session' })
  async startSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.service.startSession(id, user.sub);
  }

  @Post('sessions/:id/stop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stop a session' })
  async stopSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.service.stopSession(id, user.sub);
  }

  @Post('sessions/:id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Join a session' })
  async joinSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.service.joinSession(id, user.sub);
  }

  @Post('sessions/:id/leave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Leave a session' })
  async leaveSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.service.leaveSession(id, user.sub);
  }

  @Post('sessions/:id/raise-hand')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Raise or lower hand' })
  async raiseHand(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { raised: boolean },
  ) {
    return this.service.raiseHand(id, user.sub, body.raised);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get active sessions' })
  async getActiveSessions() {
    return this.service.getActiveSessions();
  }

  @Get('sessions/my')
  @ApiOperation({ summary: 'Get my hosted sessions' })
  async getHostSessions(@CurrentUser() user: JwtPayload) {
    return this.service.getHostSessions(user.sub);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: 'Get session details' })
  async getSession(@Param('id') id: string) {
    return this.service.getSession(id);
  }

  @Get('sessions/:id/messages')
  @ApiOperation({ summary: 'Get session messages' })
  async getSessionMessages(@Param('id') id: string) {
    return this.service.getSessionMessages(id);
  }

  @Get('sessions/:id/participants')
  @ApiOperation({ summary: 'Get session participants' })
  async getParticipants(@Param('id') id: string) {
    return this.service.getParticipants(id);
  }

  @Post('sessions/:id/remove-participant')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a participant (host only)' })
  async removeParticipant(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { userId: string },
  ) {
    return this.service.removeParticipant(id, user.sub, body.userId);
  }
}
