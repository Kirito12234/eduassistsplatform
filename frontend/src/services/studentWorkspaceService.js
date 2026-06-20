import api from './apiService.js'

const toDateInput = (offsetDays = 1) => {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

const firstArray = (payload, key) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.[key])) return payload[key]
  return []
}

export async function loadStudentWorkspace() {
  const [coursesResult, teachersResult, bookingsResult, documentsResult, paymentsResult, notificationsResult, assignmentsResult, quizResultsResult, reviewsResult] =
    await Promise.allSettled([
      api.courses.list(),
      api.teacherProfiles.list(),
      api.bookings.student(),
      api.documents.list(),
      api.payments.history(),
      api.notifications.list(),
      api.assignments.list(),
      api.quizzes.myResults(),
      api.courses.myReviews(),
    ])

  return {
    courses:
      coursesResult.status === 'fulfilled'
        ? firstArray(coursesResult.value, 'courses')
        : [],
    teachers:
      teachersResult.status === 'fulfilled'
        ? firstArray(teachersResult.value, 'profiles')
        : [],
    bookings:
      bookingsResult.status === 'fulfilled'
        ? firstArray(bookingsResult.value, 'bookings')
        : [],
    documents:
      documentsResult.status === 'fulfilled'
        ? firstArray(documentsResult.value, 'documents')
        : [],
    payments:
      paymentsResult.status === 'fulfilled'
        ? firstArray(paymentsResult.value, 'payments')
        : [],
    notifications:
      notificationsResult.status === 'fulfilled'
        ? firstArray(notificationsResult.value, 'notifications')
        : [],
    assignments:
      assignmentsResult.status === 'fulfilled'
        ? firstArray(assignmentsResult.value, 'assignments')
        : [],
    quizResults:
      quizResultsResult.status === 'fulfilled'
        ? firstArray(quizResultsResult.value, 'results')
        : [],
    reviews:
      reviewsResult.status === 'fulfilled'
        ? firstArray(reviewsResult.value, 'reviews')
        : [],
  }
}

export function mapCourse(course) {
  const teacherName = course.teacher?.name || course.teacher?.email || 'Teacher'

  return {
    id: course._id,
    title: course.title,
    subject: course.category || 'General learning',
    level: course.level || 'All levels',
    format: course.format || 'Tutor-led',
    duration: `${course.lessonCount || 1} lesson${course.lessonCount === 1 ? '' : 's'}`,
    teacher: teacherName,
    difficulty: course.price ? `Rs. ${course.price}` : 'Free',
    match: `${Math.min(98, 82 + (course.enrolledStudents?.length || 0) * 2)}% match`,
    summary: course.description,
    imageUrl: course.imageUrl,
    creationType: course.creationType || 'teacher',
    lessonCount: course.lessonCount || 0,
    raw: course,
  }
}

export function mapTeacher(profile) {
  const subjects = profile.subjects?.length ? profile.subjects : ['General learning']
  const name = profile.user?.name || profile.user?.email || 'Teacher'

  return {
    id: profile._id,
    userId: profile.user?._id,
    name,
    specialty: profile.qualification || subjects[0],
    subjects,
    match: profile.verificationStatus === 'verified' ? '96% fit' : '88% fit',
    style: `${profile.experience || 0} years experience`,
    availability: profile.availability?.length
      ? profile.availability.join(', ')
      : profile.teachingMode || 'Flexible',
    summary: `Teaches ${subjects.join(', ')} for ${profile.levels?.join(', ') || 'all levels'} in ${profile.location || 'online or home tuition'}.`,
    avatarUrl: profile.photoUrl || profile.user?.avatarUrl,
    hourlyRate: profile.hourlyRate || 0,
    raw: profile,
  }
}

export function mapBooking(booking) {
  return {
    id: booking._id,
    student: booking.student?.name || booking.student?.email || 'Student',
    subject: booking.subject,
    tutor: booking.teacher?.name || 'Teacher',
    date: booking.date ? booking.date.slice(0, 10) : '',
    time: booking.time,
    duration: '60 min',
    mode: booking.mode === 'home' ? 'Home tuition' : 'Online',
    status: booking.status,
    goal: booking.location || 'Session details pending',
    raw: booking,
  }
}

export function mapDocument(document) {
  const categoryLabels = {
    'class-notes': 'Class notes',
    'practice-worksheet': 'Practice worksheet',
    'essay-draft': 'Essay draft',
  }
  const statusLabels = {
    ready: 'Ready to summarize',
    limited: 'Uploaded - text unavailable',
    summarized: 'Summary generated',
  }
  return {
    id: document._id,
    file: document.title,
    type: categoryLabels[document.category] || document.fileType,
    uploadedOn: document.uploadedAt ? document.uploadedAt.slice(0, 10) : '',
    status: statusLabels[document.processingStatus] || 'Ready to summarize',
    category: document.category || 'class-notes',
    canSummarize: Number(document.contentLength) > 0,
    summary: document.latestSummary || '',
    raw: document,
  }
}

export function mapPayment(payment) {
  return {
    id: payment._id,
    item: payment.plan?.name || payment.course?.title || payment.booking?.subject || 'Tutoring payment',
    amount: `$${payment.amount}`,
    dueDate: payment.createdAt ? payment.createdAt.slice(0, 10) : '',
    status: payment.status,
    raw: payment,
  }
}

export function mapNotification(notification) {
  return {
    id: notification._id,
    type: notification.type || 'Update',
    title: notification.title,
    time: notification.createdAt ? new Date(notification.createdAt).toLocaleString() : '',
    message: notification.message,
    isRead: notification.isRead,
    courseId: notification.course?._id || notification.course,
    actionUrl: notification.actionUrl,
    raw: notification,
  }
}

export function mapReview(review) {
  return {
    id: review._id,
    target: review.course?.title || 'Course review',
    subject: review.course?.category || review.course?.level || 'Course',
    rating: `${review.rating}/5`,
    title: `${review.rating}-star feedback`,
    summary: review.comment || 'No written feedback provided.',
    createdAt: review.createdAt ? new Date(review.createdAt).toLocaleString() : '',
    raw: review,
  }
}

export async function createBookingFromTeacher(teacher, subject) {
  return api.bookings.create({
    teacher: teacher.userId,
    subject: subject || teacher.subjects?.[0] || 'General learning',
    mode: teacher.raw?.teachingMode === 'offline' ? 'home' : 'online',
    location: `Requested from student dashboard for ${teacher.name}`,
    date: toDateInput(1),
    time: '05:00 PM',
    price: teacher.hourlyRate || 0,
  })
}

export async function uploadTextMaterial(title, content) {
  const file = new File([content || 'Student uploaded study note'], title, {
    type: 'text/plain',
  })
  const formData = new FormData()
  formData.append('title', title)
  formData.append('document', file)
  return api.documents.upload(formData)
}
