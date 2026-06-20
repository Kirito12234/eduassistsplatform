import api from './apiService.js'

function firstArray(result, key) {
  if (Array.isArray(result)) return result
  if (Array.isArray(result?.[key])) return result[key]
  return []
}

export async function loadTeacherWorkspace() {
  const [bookingResult, courseResult, quizResult, assignmentResult, studentResult, notificationResult] =
    await Promise.allSettled([
      api.bookings.teacher(),
      api.courses.list(),
      api.quizzes.list(),
      api.assignments.list(),
      api.studentProfiles.list(),
      api.notifications.list(),
    ])

  return {
    bookings:
      bookingResult.status === 'fulfilled'
        ? firstArray(bookingResult.value, 'bookings')
        : [],
    courses:
      courseResult.status === 'fulfilled'
        ? firstArray(courseResult.value, 'courses')
        : [],
    quizzes:
      quizResult.status === 'fulfilled'
        ? firstArray(quizResult.value, 'quizzes')
        : [],
    assignments:
      assignmentResult.status === 'fulfilled'
        ? firstArray(assignmentResult.value, 'assignments')
        : [],
    students:
      studentResult.status === 'fulfilled'
        ? firstArray(studentResult.value, 'profiles')
        : [],
    notifications:
      notificationResult.status === 'fulfilled'
        ? firstArray(notificationResult.value, 'notifications')
        : [],
  }
}

export function mapTeacherBooking(booking) {
  return {
    id: booking._id,
    raw: booking,
    student: booking.student?.name || booking.student?.email || 'Student',
    studentId: booking.student?._id,
    tutor: booking.teacher?.name || 'You',
    subject: booking.subject,
    time: `${booking.date ? new Date(booking.date).toLocaleDateString() : 'Date pending'} ${booking.time || ''}`.trim(),
    status: booking.status,
    mode: booking.mode === 'home' ? 'In person' : 'Online',
    goal: booking.location || 'Session details pending',
    duration: '60 min',
  }
}

export function mapTeacherStudent(profile) {
  return {
    id: profile._id,
    userId: profile.user?._id,
    avatarUrl: profile.photoUrl || profile.user?.avatarUrl,
    name: profile.user?.name || profile.user?.email || 'Student',
    grade: profile.educationLevel || 'Learning level pending',
    subject: profile.subjectsInterested?.[0] || 'General learning',
    progress: 72,
    note: profile.learningGoals || 'Learning goals pending.',
    raw: profile,
  }
}
