'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Users, Radio } from 'lucide-react';
import Link from 'next/link';
import { STUDENT_ROUTES } from '@/lib/routes';

interface LiveSession {
  id: string;
  title: string;
  description: string | null;
  status: string;
  host: { id: string; firstName: string; lastName: string; avatar: string | null };
  _count: { participants: number };
}

export default function StudentClassroomPage() {
  const { accessToken } = useAuth();

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['active-sessions'],
    queryFn: () => api.get<LiveSession[]>('/live-classroom/sessions', { token: accessToken || undefined }),
    enabled: !!accessToken,
    refetchInterval: 10000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Live Classroom</h1>
        <p className="text-muted-foreground mt-1">Join active tutoring sessions</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      ) : sessions && sessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sessions.map((session) => (
            <Card key={session.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{session.title}</h3>
                  <Badge variant={session.status === 'ACTIVE' ? 'default' : 'secondary'}>
                    <Radio className="h-3 w-3 mr-1" />
                    {session.status}
                  </Badge>
                </div>
                {session.description && (
                  <p className="text-sm text-muted-foreground">{session.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    <Users className="h-3 w-3 inline mr-1" />
                    {session._count.participants} participants
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Host: {session.host.firstName} {session.host.lastName}
                  </span>
                </div>
                <Link href={STUDENT_ROUTES.classroomSession(session.id)}>
                  <Button size="sm" className="w-full">Join Session</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Radio className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No active sessions</h3>
            <p className="text-sm text-muted-foreground">
              Check back later for live tutoring sessions
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
