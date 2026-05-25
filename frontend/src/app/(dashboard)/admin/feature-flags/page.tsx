'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Flag } from 'lucide-react';

interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  description: string | null;
  enabled: boolean;
  updatedAt: string;
}

export default function FeatureFlagsPage() {
  const { accessToken } = useAuth();

  const { data: flags, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-feature-flags'],
    queryFn: () =>
      api.get<FeatureFlag[]>('/admin/feature-flags', { token: accessToken || undefined }),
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
        <h1 className="text-3xl font-bold">Feature Flags</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load feature flags. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <Flag className="h-8 w-8 text-primary" />
        Feature Flags
      </h1>

      {flags && flags.length > 0 ? (
        <div className="space-y-3">
          {flags.map((flag) => (
            <Card key={flag.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{flag.name}</h3>
                  <p className="text-xs text-muted-foreground font-mono">{flag.key}</p>
                  {flag.description && (
                    <p className="text-sm text-muted-foreground mt-1">{flag.description}</p>
                  )}
                </div>
                <Badge variant={flag.enabled ? 'default' : 'secondary'}>
                  {flag.enabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Flag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No feature flags</h3>
            <p className="text-sm text-muted-foreground">
              Feature flags will appear here
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
