'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';
import { PUBLIC_ROUTES } from '@/lib/routes';
import type { Course } from '@/types';

export default function BookmarksPage() {
  const { accessToken } = useAuth();

  const { data: bookmarks, isLoading, error: queryError } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => api.get<Course[]>('/bookmarks', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Bookmarks</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load bookmarks. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Bookmarks</h1>

      {bookmarks && bookmarks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookmarks.map((course) => (
            <Link key={course.id} href={PUBLIC_ROUTES.courseDetail(course.slug)}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-4 space-y-2">
                  <h3 className="font-medium">{course.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {course.instructor.firstName} {course.instructor.lastName}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Bookmark className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No bookmarks yet</h3>
            <p className="text-sm text-muted-foreground">
              Bookmark courses to save them for later
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
