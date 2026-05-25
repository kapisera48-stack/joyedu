'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Certificate {
  id: string;
  courseTitle: string;
  issuedAt: string;
  verificationCode: string;
}

export default function CertificatesPage() {
  const { accessToken } = useAuth();

  const { data: certificates, isLoading, error: queryError } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => api.get<Certificate[]>('/certificates', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Certificates</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load certificates. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Certificates</h1>

      {certificates && certificates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certificates.map((cert) => (
            <Card key={cert.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Trophy className="h-8 w-8 text-yellow-500" />
                    <div>
                      <h3 className="font-medium">{cert.courseTitle}</h3>
                      <p className="text-sm text-muted-foreground">
                        Issued {formatDate(cert.issuedAt)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{cert.verificationCode}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No certificates yet</h3>
            <p className="text-sm text-muted-foreground">
              Complete courses to earn verifiable certificates
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
