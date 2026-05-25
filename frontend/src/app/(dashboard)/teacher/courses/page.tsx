'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { TEACHER_ROUTES } from '@/lib/routes/teacher.routes';
import type { Course } from '@/types';

export default function TeacherCoursesPage() {
  const { accessToken } = useAuth();

  const { data: courses, isLoading, error: queryError } = useQuery({
    queryKey: ['instructor-courses'],
    queryFn: () =>
      api.get<Course[]>('/courses/instructor/my-courses', { token: accessToken || undefined }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-4">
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
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Courses</h1>
        <Link href={TEACHER_ROUTES.newCourse}>
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Create Course
          </Button>
        </Link>
      </div>

      {courses && courses.length > 0 ? (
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
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={course.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                        {course.status}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {course._count?.enrollments || 0} students
                      </span>
                    </div>
                  </div>
                </div>
                <Link href={TEACHER_ROUTES.editCourse(course.id)}>
                  <Button variant="outline" size="sm">Edit</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No courses yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first course and start sharing your knowledge
            </p>
            <Link href={TEACHER_ROUTES.newCourse}>
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Create Course
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
