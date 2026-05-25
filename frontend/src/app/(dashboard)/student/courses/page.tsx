'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import { PUBLIC_ROUTES } from '@/lib/routes';
import type { Enrollment } from '@/types';

export default function StudentCoursesPage() {
  const { accessToken } = useAuth();

  const { data: enrollments, isLoading, error: queryError } = useQuery({
    queryKey: ['enrollments'],
    queryFn: () => api.get<Enrollment[]>('/enrollments', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Courses</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load courses. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Courses</h1>

      {enrollments && enrollments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {enrollments.map((enrollment) => (
            <Link key={enrollment.id} href={PUBLIC_ROUTES.courseDetail(enrollment.course.slug)}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{enrollment.course.title}</h3>
                    <Badge variant={enrollment.completedAt ? 'default' : 'secondary'}>
                      {enrollment.completedAt ? 'Completed' : 'In Progress'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {enrollment.course.instructor.firstName} {enrollment.course.instructor.lastName}
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{Math.round(enrollment.progress)}%</span>
                    </div>
                    <Progress value={enrollment.progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No courses yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start exploring courses to begin your learning journey
            </p>
            <Link href={PUBLIC_ROUTES.courses} className="text-primary hover:underline text-sm font-medium">
              Browse Courses
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
