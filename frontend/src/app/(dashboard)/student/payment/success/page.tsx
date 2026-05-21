'use client';

import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { STUDENT_ROUTES, PUBLIC_ROUTES } from '@/lib/routes';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const orderNo = searchParams.get('orderNo');
  const { accessToken } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['order-status', orderNo],
    queryFn: () =>
      api.post<{ order: { status: string; courseId: string }; providerStatus: any }>(
        '/ethio-payment/query-order',
        { orderNumber: orderNo },
        { token: accessToken || undefined },
      ),
    enabled: !!orderNo && !!accessToken,
  });

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full">
        <CardContent className="p-8 text-center space-y-4">
          {isLoading ? (
            <>
              <Loader2 className="h-12 w-12 mx-auto text-primary animate-spin" />
              <h2 className="text-xl font-semibold">Verifying payment...</h2>
              <p className="text-muted-foreground">Please wait while we confirm your payment</p>
            </>
          ) : data?.order?.status === 'SUCCESS' ? (
            <>
              <CheckCircle className="h-12 w-12 mx-auto text-green-500" />
              <h2 className="text-xl font-semibold">Payment Successful!</h2>
              <p className="text-muted-foreground">
                Your course has been unlocked. You can start learning now.
              </p>
              <div className="flex flex-col gap-2">
                <Link href={STUDENT_ROUTES.courses}>
                  <Button className="w-full">Go to My Courses</Button>
                </Link>
                <Link href={PUBLIC_ROUTES.courses}>
                  <Button variant="outline" className="w-full">Browse More Courses</Button>
                </Link>
              </div>
            </>
          ) : (
            <>
              <Loader2 className="h-12 w-12 mx-auto text-orange-500" />
              <h2 className="text-xl font-semibold">Payment Processing</h2>
              <p className="text-muted-foreground">
                Your payment is being processed. It may take a few moments to confirm.
              </p>
              <Link href={STUDENT_ROUTES.dashboard}>
                <Button variant="outline" className="w-full">Back to Dashboard</Button>
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
