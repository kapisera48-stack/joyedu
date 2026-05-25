'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import Link from 'next/link';
import { PUBLIC_ROUTES } from '@/lib/routes';
import { STUDENT_ROUTES } from '@/lib/routes/student.routes';

export default function PaymentFailurePage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center space-y-4">
          <XCircle className="h-12 w-12 mx-auto text-destructive" />
          <h2 className="text-xl font-bold">Payment Failed</h2>
          <p className="text-sm text-muted-foreground">
            Your payment could not be processed. No charges were made.
            Please try again or contact support if the issue persists.
          </p>
          <div className="flex gap-3 justify-center">
            <Link href={PUBLIC_ROUTES.courses}>
              <Button variant="outline">Browse Courses</Button>
            </Link>
            <Link href={STUDENT_ROUTES.dashboard}>
              <Button>Back to Dashboard</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
