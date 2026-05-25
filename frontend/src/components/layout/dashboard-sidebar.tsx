'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import {
  BarChart3,
  BookOpen,
  Code,
  CreditCard,
  DollarSign,
  GraduationCap,
  Home,
  MessageSquare,
  Monitor,
  Settings,
  Shield,
  Trophy,
  Users,
  FileText,
  Flag,
  Bell,
  Bookmark,
  Heart,
  PlusCircle,
} from 'lucide-react';
import { STUDENT_ROUTES } from '@/lib/routes/student.routes';
import { TEACHER_ROUTES } from '@/lib/routes/teacher.routes';
import { ADMIN_ROUTES } from '@/lib/routes/admin.routes';

const studentLinks = [
  { href: STUDENT_ROUTES.dashboard, icon: Home, label: 'Dashboard' },
  { href: STUDENT_ROUTES.courses, icon: BookOpen, label: 'My Courses' },
  { href: STUDENT_ROUTES.bookmarks, icon: Bookmark, label: 'Bookmarks' },
  { href: STUDENT_ROUTES.wishlist, icon: Heart, label: 'Wishlist' },
  { href: STUDENT_ROUTES.certificates, icon: Trophy, label: 'Certificates' },
  { href: STUDENT_ROUTES.classroom, icon: Monitor, label: 'Classroom' },
  { href: STUDENT_ROUTES.messages, icon: MessageSquare, label: 'Messages' },
  { href: STUDENT_ROUTES.notifications, icon: Bell, label: 'Notifications' },
  { href: STUDENT_ROUTES.settings, icon: Settings, label: 'Settings' },
];

const teacherLinks = [
  { href: TEACHER_ROUTES.dashboard, icon: Home, label: 'Dashboard' },
  { href: TEACHER_ROUTES.courses, icon: BookOpen, label: 'My Courses' },
  { href: TEACHER_ROUTES.newCourse, icon: PlusCircle, label: 'Create Course' },
  { href: TEACHER_ROUTES.analytics, icon: BarChart3, label: 'Analytics' },
  { href: TEACHER_ROUTES.revenue, icon: DollarSign, label: 'Revenue' },
  { href: TEACHER_ROUTES.students, icon: Users, label: 'Students' },
  { href: TEACHER_ROUTES.messages, icon: MessageSquare, label: 'Messages' },
  { href: TEACHER_ROUTES.settings, icon: Settings, label: 'Settings' },
];

const adminLinks = [
  { href: ADMIN_ROUTES.dashboard, icon: Home, label: 'Dashboard' },
  { href: ADMIN_ROUTES.users, icon: Users, label: 'Users' },
  { href: ADMIN_ROUTES.courses, icon: BookOpen, label: 'Courses' },
  { href: ADMIN_ROUTES.analytics, icon: BarChart3, label: 'Analytics' },
  { href: ADMIN_ROUTES.payouts, icon: DollarSign, label: 'Payouts' },
  { href: ADMIN_ROUTES.payments, icon: CreditCard, label: 'Payments' },
  { href: ADMIN_ROUTES.challenges, icon: Code, label: 'Challenges' },
  { href: ADMIN_ROUTES.auditLogs, icon: FileText, label: 'Audit Logs' },
  { href: ADMIN_ROUTES.featureFlags, icon: Flag, label: 'Feature Flags' },
  { href: ADMIN_ROUTES.settings, icon: Settings, label: 'Settings' },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const links =
    user?.activeRole === 'ADMIN'
      ? adminLinks
      : user?.activeRole === 'TEACHER'
        ? teacherLinks
        : studentLinks;

  const roleIcon =
    user?.activeRole === 'ADMIN' ? Shield : user?.activeRole === 'TEACHER' ? GraduationCap : BookOpen;
  const RoleIcon = roleIcon;

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r bg-background h-[calc(100vh-4rem)] sticky top-16">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <RoleIcon className="h-4 w-4" />
          <span>{user?.activeRole} Mode</span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
