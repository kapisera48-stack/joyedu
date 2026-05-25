'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { STUDENT_ROUTES } from '@/lib/routes/student.routes';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const { accessToken } = useAuth();
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const txRef = searchParams.get('tx_ref');
    if (!accessToken) return;

    const verify = async () => {
      try {
        if (sessionId) {
          await api.post('/payments/verify', { sessionId }, { token: accessToken });
        } else if (txRef) {
          await api.post('/payments/verify-telebirr', { txRef }, { token: accessToken });
        }
        setVerified(true);
      } catch {
        setError('Payment verification failed. Please contact support if you were charged.');
      } finally {
        setVerifying(false);
      }
    };

    verify();
  }, [searchParams, accessToken]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center space-y-4">
          {verifying ? (
            <>
              <Loader2 className="h-12 w-12 mx-auto text-primary animate-spin" />
              <h2 className="text-xl font-bold">Verifying payment...</h2>
              <p className="text-sm text-muted-foreground">Please wait while we confirm your payment.</p>
            </>
          ) : verified ? (
            <>
              <CheckCircle className="h-12 w-12 mx-auto text-green-500" />
              <h2 className="text-xl font-bold">Payment Successful!</h2>
              <p className="text-sm text-muted-foreground">
                Your enrollment has been confirmed. You can now access the course.
              </p>
              <Link href={STUDENT_ROUTES.courses}>
                <Button>Go to My Courses</Button>
              </Link>
            </>
          ) : (
            <>
              <div className="h-12 w-12 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                <span className="text-destructive text-2xl font-bold">!</span>
              </div>
              <h2 className="text-xl font-bold">Verification Issue</h2>
              <p className="text-sm text-destructive">{error}</p>
              <Link href={STUDENT_ROUTES.dashboard}>
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
