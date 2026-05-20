import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard stats' })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'List all users' })
  async getUsers(@Query() query: PaginationDto) {
    return this.adminService.getUsers(query);
  }

  @Post('users/:id/approve-teacher')
  @ApiOperation({ summary: 'Approve user as teacher' })
  async approveTeacher(@Param('id') id: string) {
    return this.adminService.approveTeacher(id);
  }

  @Put('users/:id/toggle-active')
  @ApiOperation({ summary: 'Toggle user active status' })
  async toggleUserActive(@Param('id') id: string) {
    return this.adminService.toggleUserActive(id);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get audit logs' })
  async getAuditLogs(@Query() query: PaginationDto) {
    return this.adminService.getAuditLogs(query);
  }

  @Get('feature-flags')
  @ApiOperation({ summary: 'Get feature flags' })
  async getFeatureFlags() {
    return this.adminService.getFeatureFlags();
  }

  @Put('feature-flags/:id/toggle')
  @ApiOperation({ summary: 'Toggle feature flag' })
  async toggleFeatureFlag(@Param('id') id: string) {
    return this.adminService.toggleFeatureFlag(id);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get platform analytics' })
  async getPlatformAnalytics() {
    return this.adminService.getPlatformAnalytics();
  }
}
