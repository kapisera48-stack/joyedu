'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen } from 'lucide-react';
import type { Course, PaginatedResponse } from '@/types';

export default function AdminCoursesPage() {
  const { accessToken } = useAuth();

  const { data, isLoading, error: queryError } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () =>
      api.get<PaginatedResponse<Course>>('/admin/courses', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Courses</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load courses. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  const courses = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-primary" />
          Courses
        </h1>
        <span className="text-sm text-muted-foreground">{data?.meta?.total ?? 0} total</span>
      </div>

      {courses.length > 0 ? (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card key={course.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">{course.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {course.instructor.firstName} {course.instructor.lastName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={course.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                    {course.status}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {course._count?.enrollments ?? 0} students
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No courses found</h3>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
