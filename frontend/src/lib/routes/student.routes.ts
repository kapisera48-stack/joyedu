export const STUDENT_ROUTES = {
  dashboard: '/student',
  courses: '/student/courses',
  bookmarks: '/student/bookmarks',
  wishlist: '/student/wishlist',
  certificates: '/student/certificates',
  messages: '/student/messages',
  notifications: '/student/notifications',
  settings: '/student/settings',
  classroom: '/student/classroom',
  classroomSession: (sessionId: string) => `/student/classroom/${sessionId}`,
  paymentSuccess: '/student/payment/success',
  paymentFailure: '/student/payment/failure',
} as const;

export type StudentRoute = (typeof STUDENT_ROUTES)[keyof typeof STUDENT_ROUTES];
