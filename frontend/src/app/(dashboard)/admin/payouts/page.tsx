'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Payout {
  id: string;
  instructorName: string;
  amount: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}

export default function AdminPayoutsPage() {
  const { accessToken } = useAuth();

  const { data: payouts, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-payouts'],
    queryFn: () =>
      api.get<Payout[]>('/admin/payouts', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Payouts</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load payouts. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusVariant = (status: Payout['status']) => {
    switch (status) {
      case 'COMPLETED': return 'default' as const;
      case 'PROCESSING': return 'secondary' as const;
      case 'FAILED': return 'destructive' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <DollarSign className="h-8 w-8 text-primary" />
        Payouts
      </h1>

      {payouts && payouts.length > 0 ? (
        <div className="space-y-3">
          {payouts.map((payout) => (
            <Card key={payout.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{payout.instructorName}</h3>
                  <p className="text-sm text-muted-foreground">{formatDate(payout.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">${payout.amount.toFixed(2)}</span>
                  <Badge variant={statusVariant(payout.status)}>{payout.status}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No payouts yet</h3>
            <p className="text-sm text-muted-foreground">
              Instructor payouts will appear here
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
