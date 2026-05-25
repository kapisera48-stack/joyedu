'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, TrendingUp, CreditCard, Percent } from 'lucide-react';

interface RevenueData {
  totalRevenue: number;
  netRevenue: number;
  platformFee: number;
  totalTransactions: number;
  recentPayouts?: { id: string; amount: number; status: string; createdAt: string }[];
}

export default function TeacherRevenuePage() {
  const { accessToken } = useAuth();

  const { data: revenue, isLoading, error: queryError } = useQuery({
    queryKey: ['instructor-revenue'],
    queryFn: () =>
      api.get<RevenueData>('/payments/revenue', { token: accessToken || undefined }),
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
        <h1 className="text-3xl font-bold">Revenue</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load revenue data. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <DollarSign className="h-8 w-8 text-primary" />
        Revenue
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">${revenue?.totalRevenue?.toFixed(2) ?? '0.00'}</p>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">${revenue?.netRevenue?.toFixed(2) ?? '0.00'}</p>
              <p className="text-sm text-muted-foreground">Net Revenue</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Percent className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">${revenue?.platformFee?.toFixed(2) ?? '0.00'}</p>
              <p className="text-sm text-muted-foreground">Platform Fee</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{revenue?.totalTransactions ?? 0}</p>
              <p className="text-sm text-muted-foreground">Transactions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {revenue?.recentPayouts && revenue.recentPayouts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Payouts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {revenue.recentPayouts.map((payout) => (
                <div key={payout.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="font-medium">${payout.amount.toFixed(2)}</span>
                  <span className="text-sm text-muted-foreground">{payout.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
