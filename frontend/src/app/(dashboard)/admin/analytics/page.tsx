'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, Users, BookOpen, DollarSign, TrendingUp } from 'lucide-react';

interface PlatformAnalytics {
  last30Days: {
    newUsers: number;
    newEnrollments: number;
    revenue: number;
    transactions: number;
  };
  growth: {
    usersGrowth: number;
    enrollmentsGrowth: number;
    revenueGrowth: number;
  };
}

export default function AdminAnalyticsPage() {
  const { accessToken } = useAuth();

  const { data: analytics, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-analytics-full'],
    queryFn: () =>
      api.get<PlatformAnalytics>('/admin/analytics', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load analytics. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <BarChart3 className="h-8 w-8 text-primary" />
        Platform Analytics
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Last 30 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-blue-500/5">
              <Users className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{analytics?.last30Days.newUsers ?? 0}</p>
                <p className="text-sm text-muted-foreground">New Users</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-green-500/5">
              <BookOpen className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{analytics?.last30Days.newEnrollments ?? 0}</p>
                <p className="text-sm text-muted-foreground">Enrollments</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-orange-500/5">
              <DollarSign className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">
                  ${analytics?.last30Days.revenue?.toFixed(2) ?? '0.00'}
                </p>
                <p className="text-sm text-muted-foreground">Revenue</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-purple-500/5">
              <TrendingUp className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{analytics?.last30Days.transactions ?? 0}</p>
                <p className="text-sm text-muted-foreground">Transactions</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {analytics?.growth && (
        <Card>
          <CardHeader>
            <CardTitle>Growth Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <p className="text-3xl font-bold text-blue-500">
                  {analytics.growth.usersGrowth >= 0 ? '+' : ''}{analytics.growth.usersGrowth}%
                </p>
                <p className="text-sm text-muted-foreground mt-1">User Growth</p>
              </div>
              <div className="text-center p-4">
                <p className="text-3xl font-bold text-green-500">
                  {analytics.growth.enrollmentsGrowth >= 0 ? '+' : ''}{analytics.growth.enrollmentsGrowth}%
                </p>
                <p className="text-sm text-muted-foreground mt-1">Enrollment Growth</p>
              </div>
              <div className="text-center p-4">
                <p className="text-3xl font-bold text-orange-500">
                  {analytics.growth.revenueGrowth >= 0 ? '+' : ''}{analytics.growth.revenueGrowth}%
                </p>
                <p className="text-sm text-muted-foreground mt-1">Revenue Growth</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
