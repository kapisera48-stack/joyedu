'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users } from 'lucide-react';
import type { PaginatedResponse } from '@/types';

interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  roles: string[];
  activeRole: string;
  isEmailVerified: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const { accessToken } = useAuth();

  const { data, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () =>
      api.get<PaginatedResponse<AdminUser>>('/admin/users', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Users</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load users. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  const users = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Users className="h-8 w-8 text-primary" />
          Users
        </h1>
        <span className="text-sm text-muted-foreground">{data?.meta?.total ?? 0} total</span>
      </div>

      {users.length > 0 ? (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={u.avatar || undefined} />
                  <AvatarFallback>{u.firstName[0]}{u.lastName[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-medium">{u.firstName} {u.lastName}</h3>
                  <p className="text-sm text-muted-foreground">{u.email}</p>
                </div>
                <div className="flex gap-1">
                  {u.roles.map((role) => (
                    <Badge key={role} variant={role === u.activeRole ? 'default' : 'outline'} className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
                {!u.isEmailVerified && (
                  <Badge variant="destructive" className="text-xs">Unverified</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No users found</h3>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
