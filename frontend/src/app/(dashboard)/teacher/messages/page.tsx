'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquare } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Conversation {
  id: string;
  participant: {
    firstName: string;
    lastName: string;
    avatar: string | null;
  };
  lastMessage: string;
  unreadCount: number;
  updatedAt: string;
}

export default function TeacherMessagesPage() {
  const { accessToken } = useAuth();

  const { data: conversations, isLoading, error: queryError } = useQuery({
    queryKey: ['teacher-conversations'],
    queryFn: () =>
      api.get<Conversation[]>('/messages/conversations', { token: accessToken || undefined }),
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
        <h1 className="text-3xl font-bold">Messages</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load messages. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Messages</h1>

      {conversations && conversations.length > 0 ? (
        <div className="space-y-3">
          {conversations.map((conv) => (
            <Card key={conv.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4 flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={conv.participant.avatar || undefined} />
                  <AvatarFallback>
                    {conv.participant.firstName[0]}{conv.participant.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">
                      {conv.participant.firstName} {conv.participant.lastName}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(conv.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                </div>
                {conv.unreadCount > 0 && (
                  <Badge>{conv.unreadCount}</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No messages yet</h3>
            <p className="text-sm text-muted-foreground">
              Messages from students will appear here
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
