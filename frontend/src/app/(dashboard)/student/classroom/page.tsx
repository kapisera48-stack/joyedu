'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Monitor, Users } from 'lucide-react';

interface ClassroomSession {
  id: string;
  title: string;
  courseTitle: string;
  instructorName: string;
  status: 'LIVE' | 'SCHEDULED' | 'ENDED';
  participantCount: number;
  scheduledAt: string;
}

export default function ClassroomPage() {
  const { accessToken } = useAuth();

  const { data: sessions, isLoading, error: queryError } = useQuery({
    queryKey: ['classroom-sessions'],
    queryFn: () =>
      api.get<ClassroomSession[]>('/classroom/sessions', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Classroom</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load classroom sessions. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Classroom</h1>

      {sessions && sessions.length > 0 ? (
        <div className="space-y-4">
          {sessions.map((session) => (
            <Card key={session.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Monitor className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">{session.title}</h3>
                    <p className="text-sm text-muted-foreground">{session.courseTitle}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant={session.status === 'LIVE' ? 'default' : 'secondary'}
                      >
                        {session.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {session.participantCount}
                      </span>
                    </div>
                  </div>
                </div>
                {session.status === 'LIVE' && (
                  <Button size="sm">Join</Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Monitor className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No live sessions</h3>
            <p className="text-sm text-muted-foreground">
              Check back later for scheduled live classroom sessions
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
