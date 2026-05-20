import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma.service';
import { PaginationDto, PaginatedResult } from '../common/dto/pagination.dto';
import type { Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [users, courses, enrollments, transactions] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.course.count({ where: { deletedAt: null } }),
      this.prisma.enrollment.count(),
      this.prisma.transaction.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    return {
      totalUsers: users,
      totalCourses: courses,
      totalEnrollments: enrollments,
      totalRevenue: Number(transactions._sum.amount || 0),
      totalTransactions: transactions._count,
    };
  }

  async getUsers(query: PaginationDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: 'insensitive' } },
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          roles: true,
          isActive: true,
          isEmailVerified: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return new PaginatedResult(users, total, page, limit);
  }

  async approveTeacher(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const roles = user.roles.includes('TEACHER') ? user.roles : [...user.roles, 'TEACHER' as Role];
    return this.prisma.user.update({
      where: { id: userId },
      data: { roles },
    });
  }

  async toggleUserActive(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });
  }

  async getAuditLogs(query: PaginationDto) {
    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, firstName: true, lastName: true } } },
      }),
      this.prisma.auditLog.count(),
    ]);

    return new PaginatedResult(logs, total, page, limit);
  }

  async getFeatureFlags() {
    return this.prisma.featureFlag.findMany({ orderBy: { key: 'asc' } });
  }

  async toggleFeatureFlag(id: string) {
    const flag = await this.prisma.featureFlag.findUnique({ where: { id } });
    if (!flag) throw new NotFoundException('Feature flag not found');

    return this.prisma.featureFlag.update({
      where: { id },
      data: { isEnabled: !flag.isEnabled },
    });
  }

  async createAuditLog(userId: string | null, action: string, entity: string, entityId?: string, metadata?: Prisma.InputJsonValue) {
    return this.prisma.auditLog.create({
      data: { userId, action, entity, entityId, metadata },
    });
  }

  async getPlatformAnalytics() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [newUsers, newEnrollments, recentTransactions] = await Promise.all([
      this.prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo }, deletedAt: null } }),
      this.prisma.enrollment.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.transaction.findMany({
        where: { createdAt: { gte: thirtyDaysAgo }, status: 'COMPLETED' },
        select: { amount: true, createdAt: true },
      }),
    ]);

    const recentRevenue = recentTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

    return {
      last30Days: {
        newUsers,
        newEnrollments,
        revenue: recentRevenue,
        transactions: recentTransactions.length,
      },
    };
  }
}
