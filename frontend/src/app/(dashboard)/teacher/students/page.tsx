'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Users } from 'lucide-react';

interface StudentInfo {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
  enrolledCourses: number;
  joinedAt: string;
}

export default function TeacherStudentsPage() {
  const { accessToken } = useAuth();

  const { data: students, isLoading, error: queryError } = useQuery({
    queryKey: ['instructor-students'],
    queryFn: () =>
      api.get<StudentInfo[]>('/courses/instructor/students', { token: accessToken || undefined }),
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
        <h1 className="text-3xl font-bold">Students</h1>
        <Card>
          <CardContent className="p-8 text-center text-destructive">
            Failed to load students. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <Users className="h-8 w-8 text-primary" />
        Students
      </h1>

      {students && students.length > 0 ? (
        <div className="space-y-3">
          {students.map((student) => (
            <Card key={student.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={student.avatar || undefined} />
                  <AvatarFallback>
                    {student.firstName[0]}{student.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-medium">
                    {student.firstName} {student.lastName}
                  </h3>
                  <p className="text-sm text-muted-foreground">{student.email}</p>
                </div>
                <span className="text-sm text-muted-foreground">
                  {student.enrolledCourses} course{student.enrolledCourses !== 1 ? 's' : ''}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No students yet</h3>
            <p className="text-sm text-muted-foreground">
              Students will appear here once they enroll in your courses
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
