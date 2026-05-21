import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateSessionDto } from './dto/live-classroom.dto';

@Injectable()
export class LiveClassroomService {
  private readonly logger = new Logger(LiveClassroomService.name);

  constructor(private prisma: PrismaService) {}

  async createSession(hostId: string, dto: CreateSessionDto) {
    const session = await this.prisma.liveClassSession.create({
      data: {
        title: dto.title,
        description: dto.description,
        hostId,
        courseId: dto.courseId,
        maxParticipants: dto.maxParticipants ?? 50,
      },
      include: {
        host: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      },
    });

    this.logger.log(`Session created: ${session.id} by ${hostId}`);
    return session;
  }

  async startSession(sessionId: string, hostId: string) {
    const session = await this.getSessionOrFail(sessionId);
    if (session.hostId !== hostId) {
      throw new ForbiddenException('Only the host can start the session');
    }
    if (session.status === 'ACTIVE') {
      throw new BadRequestException('Session is already active');
    }
    if (session.status === 'ENDED') {
      throw new BadRequestException('Session has already ended');
    }

    return this.prisma.liveClassSession.update({
      where: { id: sessionId },
      data: { status: 'ACTIVE', startedAt: new Date() },
      include: {
        host: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      },
    });
  }

  async stopSession(sessionId: string, hostId: string) {
    const session = await this.getSessionOrFail(sessionId);
    if (session.hostId !== hostId) {
      throw new ForbiddenException('Only the host can stop the session');
    }

    return this.prisma.liveClassSession.update({
      where: { id: sessionId },
      data: { status: 'ENDED', endedAt: new Date() },
    });
  }

  async joinSession(sessionId: string, userId: string) {
    const session = await this.getSessionOrFail(sessionId);
    if (session.status === 'ENDED') {
      throw new BadRequestException('Session has ended');
    }

    const participantCount = await this.prisma.liveClassParticipant.count({
      where: { sessionId, leftAt: null },
    });
    if (participantCount >= session.maxParticipants) {
      throw new BadRequestException('Session is full');
    }

    const existing = await this.prisma.liveClassParticipant.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    });

    if (existing) {
      if (existing.leftAt) {
        return this.prisma.liveClassParticipant.update({
          where: { id: existing.id },
          data: { leftAt: null, joinedAt: new Date() },
          include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
        });
      }
      return existing;
    }

    const role = session.hostId === userId ? 'HOST' : 'PARTICIPANT';

    return this.prisma.liveClassParticipant.create({
      data: { sessionId, userId, role: role as any },
      include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
    });
  }

  async leaveSession(sessionId: string, userId: string) {
    const participant = await this.prisma.liveClassParticipant.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    });
    if (!participant) return { message: 'Not in session' };

    await this.prisma.liveClassParticipant.update({
      where: { id: participant.id },
      data: { leftAt: new Date() },
    });
    return { message: 'Left session' };
  }

  async raiseHand(sessionId: string, userId: string, raised: boolean) {
    const participant = await this.prisma.liveClassParticipant.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    });
    if (!participant) throw new BadRequestException('Not in this session');

    return this.prisma.liveClassParticipant.update({
      where: { id: participant.id },
      data: { isHandRaised: raised },
    });
  }

  async sendMessage(sessionId: string, senderId: string, content: string, type = 'chat') {
    const session = await this.getSessionOrFail(sessionId);
    if (session.status === 'ENDED') {
      throw new BadRequestException('Session has ended');
    }

    return this.prisma.liveClassMessage.create({
      data: { sessionId, senderId, content, type },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      },
    });
  }

  async getSession(sessionId: string) {
    return this.prisma.liveClassSession.findUnique({
      where: { id: sessionId },
      include: {
        host: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        participants: {
          where: { leftAt: null },
          include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
        },
      },
    });
  }

  async getSessionMessages(sessionId: string, take = 50) {
    return this.prisma.liveClassMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      take,
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      },
    });
  }

  async getActiveSessions() {
    return this.prisma.liveClassSession.findMany({
      where: { status: 'ACTIVE' },
      include: {
        host: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        _count: { select: { participants: true } },
      },
      orderBy: { startedAt: 'desc' },
    });
  }

  async getHostSessions(hostId: string) {
    return this.prisma.liveClassSession.findMany({
      where: { hostId },
      include: {
        _count: { select: { participants: true, messages: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getParticipants(sessionId: string) {
    return this.prisma.liveClassParticipant.findMany({
      where: { sessionId, leftAt: null },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      },
    });
  }

  async removeParticipant(sessionId: string, hostId: string, participantUserId: string) {
    const session = await this.getSessionOrFail(sessionId);
    if (session.hostId !== hostId) {
      throw new ForbiddenException('Only the host can remove participants');
    }

    const participant = await this.prisma.liveClassParticipant.findUnique({
      where: { sessionId_userId: { sessionId, userId: participantUserId } },
    });
    if (!participant) throw new NotFoundException('Participant not found');

    await this.prisma.liveClassParticipant.update({
      where: { id: participant.id },
      data: { leftAt: new Date() },
    });
    return { message: 'Participant removed' };
  }

  private async getSessionOrFail(sessionId: string) {
    const session = await this.prisma.liveClassSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }
}
