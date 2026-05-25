'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Payment {
  id: string;
  userName: string;
  courseTitle: string;
  amount: number;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'REFUNDED';
  provider: string;
  createdAt: string;
}

export default function AdminPaymentsPage() {
  const { accessToken } = useAuth();

  const { data: payments, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () =>
      api.get<Payment[]>('/admin/payments', { token: accessToken || undefined }),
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
        <h1 className="text-3xl font-bold">Payments</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load payments. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusVariant = (status: Payment['status']) => {
    switch (status) {
      case 'COMPLETED': return 'default' as const;
      case 'PENDING': return 'secondary' as const;
      case 'FAILED': return 'destructive' as const;
      case 'REFUNDED': return 'outline' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <CreditCard className="h-8 w-8 text-primary" />
        Payments
      </h1>

      {payments && payments.length > 0 ? (
        <div className="space-y-3">
          {payments.map((payment) => (
            <Card key={payment.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{payment.courseTitle}</h3>
                  <p className="text-sm text-muted-foreground">
                    {payment.userName} &middot; {payment.provider} &middot; {formatDate(payment.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">${payment.amount.toFixed(2)}</span>
                  <Badge variant={statusVariant(payment.status)}>{payment.status}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No payments yet</h3>
            <p className="text-sm text-muted-foreground">
              Payment transactions will appear here
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
