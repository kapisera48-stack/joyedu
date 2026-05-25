'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Code } from 'lucide-react';
import type { CodingChallenge } from '@/types';

export default function AdminChallengesPage() {
  const { accessToken } = useAuth();

  const { data: challenges, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-challenges'],
    queryFn: () =>
      api.get<CodingChallenge[]>('/admin/challenges', { token: accessToken || undefined }),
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
        <h1 className="text-3xl font-bold">Challenges</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load challenges. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <Code className="h-8 w-8 text-primary" />
        Coding Challenges
      </h1>

      {challenges && challenges.length > 0 ? (
        <div className="space-y-3">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                    <Code className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">{challenge.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{challenge.difficulty}</Badge>
                      <Badge variant="outline">{challenge.language}</Badge>
                    </div>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">{challenge.points} pts</span>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Code className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No challenges yet</h3>
            <p className="text-sm text-muted-foreground">
              Coding challenges will appear here
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
