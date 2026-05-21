'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import Link from 'next/link';
import { PUBLIC_ROUTES, STUDENT_ROUTES } from '@/lib/routes';

export default function PaymentFailurePage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full">
        <CardContent className="p-8 text-center space-y-4">
          <XCircle className="h-12 w-12 mx-auto text-red-500" />
          <h2 className="text-xl font-semibold">Payment Failed</h2>
          <p className="text-muted-foreground">
            Your payment could not be processed. Please try again or contact support.
          </p>
          <div className="flex flex-col gap-2">
            <Link href={PUBLIC_ROUTES.courses}>
              <Button className="w-full">Try Again</Button>
            </Link>
            <Link href={STUDENT_ROUTES.dashboard}>
              <Button variant="outline" className="w-full">Back to Dashboard</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
