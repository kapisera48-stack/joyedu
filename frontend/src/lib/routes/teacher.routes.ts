export const TEACHER_ROUTES = {
  dashboard: '/teacher',
  courses: '/teacher/courses',
  createCourse: '/teacher/courses/new',
  editCourse: (courseId: string) => `/teacher/courses/${courseId}/edit`,
  analytics: '/teacher/analytics',
  revenue: '/teacher/revenue',
  students: '/teacher/students',
  messages: '/teacher/messages',
  settings: '/teacher/settings',
  classroom: '/teacher/classroom',
  classroomSession: (sessionId: string) => `/teacher/classroom/${sessionId}`,
  createSession: '/teacher/classroom/new',
} as const;

export type TeacherRoute = (typeof TEACHER_ROUTES)[keyof typeof TEACHER_ROUTES];
