'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Radio, Users, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { TEACHER_ROUTES } from '@/lib/routes';

interface HostedSession {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  _count: { participants: number; messages: number };
}

export default function TeacherClassroomPage() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['host-sessions'],
    queryFn: () => api.get<HostedSession[]>('/live-classroom/sessions/my', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/live-classroom/sessions', { title, description: description || undefined }, { token: accessToken || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-sessions'] });
      setTitle('');
      setDescription('');
      setShowCreate(false);
    },
  });

  const startMutation = useMutation({
    mutationFn: (sessionId: string) =>
      api.post(`/live-classroom/sessions/${sessionId}/start`, undefined, { token: accessToken || undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['host-sessions'] }),
  });

  const stopMutation = useMutation({
    mutationFn: (sessionId: string) =>
      api.post(`/live-classroom/sessions/${sessionId}/stop`, undefined, { token: accessToken || undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['host-sessions'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Live Classroom</h1>
          <p className="text-muted-foreground mt-1">Manage your tutoring sessions</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)} className="gap-2">
          <PlusCircle className="h-4 w-4" />
          New Session
        </Button>
      </div>

      {showCreate && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <Input
              placeholder="Session title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                onClick={() => createMutation.mutate()}
                disabled={!title || createMutation.isPending}
              >
                {createMutation.isPending ? 'Creating...' : 'Create Session'}
              </Button>
              <Button variant="outline" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : sessions && sessions.length > 0 ? (
        <div className="space-y-3">
          {sessions.map((session) => (
            <Card key={session.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{session.title}</h3>
                    <Badge variant={
                      session.status === 'ACTIVE' ? 'default' :
                      session.status === 'ENDED' ? 'secondary' : 'outline'
                    }>
                      {session.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span><Users className="h-3 w-3 inline mr-1" />{session._count.participants}</span>
                    <span><MessageSquare className="h-3 w-3 inline mr-1" />{session._count.messages}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {session.status === 'SCHEDULED' && (
                    <Button
                      size="sm"
                      onClick={() => startMutation.mutate(session.id)}
                      disabled={startMutation.isPending}
                    >
                      Start
                    </Button>
                  )}
                  {session.status === 'ACTIVE' && (
                    <>
                      <Link href={TEACHER_ROUTES.classroomSession(session.id)}>
                        <Button size="sm" variant="outline">Enter</Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => stopMutation.mutate(session.id)}
                        disabled={stopMutation.isPending}
                      >
                        Stop
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Radio className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No sessions yet</h3>
            <p className="text-sm text-muted-foreground">
              Create your first live tutoring session
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
