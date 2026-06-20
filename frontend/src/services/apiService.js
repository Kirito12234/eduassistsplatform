import apiClient from './apiClient.js'

const unwrap = (response) => response.data.data ?? response.data
const aiRequestConfig = { timeout: 60000 }

const api = {
  index: () => apiClient.get('/').then(unwrap),
  health: () => apiClient.get('/health').then(unwrap),
  dashboard: () => apiClient.get('/dashboard').then(unwrap),

  auth: {
    register: (payload) => apiClient.post('/auth/register', payload).then(unwrap),
    login: (payload) => apiClient.post('/auth/login', payload).then(unwrap),
    logout: () => apiClient.post('/auth/logout').then(unwrap),
    me: () => apiClient.get('/auth/me').then(unwrap),
    updateMe: (payload) => apiClient.patch('/auth/me', payload).then(unwrap),
    changePassword: (payload) => apiClient.patch('/auth/change-password', payload).then(unwrap),
    uploadAvatar: (payload) =>
      apiClient.post('/auth/me/avatar', payload, { headers: { 'Content-Type': 'multipart/form-data' } }).then(unwrap),
  },

  admin: {
    analytics: () => apiClient.get('/admin/analytics').then(unwrap),
    students: () => apiClient.get('/admin/students').then(unwrap),
    updateStudent: (id, payload) => apiClient.patch(`/admin/students/${id}`, payload).then(unwrap),
    deleteStudent: (id) => apiClient.delete(`/admin/students/${id}`).then(unwrap),
    teachers: () => apiClient.get('/admin/teachers').then(unwrap),
    updateTeacher: (id, payload) => apiClient.patch(`/admin/teachers/${id}`, payload).then(unwrap),
    deleteTeacher: (id) => apiClient.delete(`/admin/teachers/${id}`).then(unwrap),
    verifyTeacher: (id, payload) => apiClient.patch(`/admin/teachers/${id}/verify`, payload).then(unwrap),
    courses: () => apiClient.get('/admin/courses').then(unwrap),
    updateCourse: (id, payload) => apiClient.patch(`/admin/courses/${id}`, payload).then(unwrap),
    deleteCourse: (id) => apiClient.delete(`/admin/courses/${id}`).then(unwrap),
    bookings: () => apiClient.get('/admin/bookings').then(unwrap),
    updateBooking: (id, payload) => apiClient.patch(`/admin/bookings/${id}`, payload).then(unwrap),
    payments: () => apiClient.get('/admin/payments').then(unwrap),
    updatePayment: (id, payload) => apiClient.patch(`/admin/payments/${id}`, payload).then(unwrap),
    reviews: () => apiClient.get('/admin/reviews').then(unwrap),
    deleteReview: (id) => apiClient.delete(`/admin/reviews/${id}`).then(unwrap),
  },

  ai: {
    chat: (payload) => apiClient.post('/ai/chat', payload, aiRequestConfig).then(unwrap),
    chatHistory: () => apiClient.get('/ai/chat/history').then(unwrap),
    clearChatHistory: () => apiClient.delete('/ai/chat/history').then(unwrap),
    artifacts: (type = '') => apiClient.get('/ai/artifacts', { params: type ? { type } : {} }).then(unwrap),
    deleteArtifact: (id) => apiClient.delete(`/ai/artifacts/${id}`).then(unwrap),
    addCourseLesson: (id, payload) => apiClient.post(`/ai/artifacts/${id}/lessons`, payload, aiRequestConfig).then(unwrap),
    saveArtifactAttempt: (id, payload) => apiClient.post(`/ai/artifacts/${id}/attempts`, payload).then(unwrap),
    courseGenerator: (payload) => apiClient.post('/ai/course-generator', payload, aiRequestConfig).then(unwrap),
    quizGenerator: (payload) => apiClient.post('/ai/quiz-generator', payload, aiRequestConfig).then(unwrap),
    summaryGenerator: (payload) => apiClient.post('/ai/summary-generator', payload, aiRequestConfig).then(unwrap),
    flashcardGenerator: (payload) => apiClient.post('/ai/flashcard-generator', payload, aiRequestConfig).then(unwrap),
    studyPlanner: (payload) => apiClient.post('/ai/study-planner', payload, aiRequestConfig).then(unwrap),
    teacherTools: (payload) => apiClient.post('/ai/teacher-tools', payload, aiRequestConfig).then(unwrap),
    imageGenerator: (payload) => apiClient.post('/ai/image-generator', payload, aiRequestConfig).then(unwrap),
  },

  assignments: {
    list: () => apiClient.get('/assignments').then(unwrap),
    create: (payload) => apiClient.post('/assignments', payload).then(unwrap),
    submissions: (id) => apiClient.get(`/assignments/${id}/submissions`).then(unwrap),
    submit: (id, payload) => apiClient.post(`/assignments/${id}/submissions`, payload).then(unwrap),
    feedback: (submissionId, payload) =>
      apiClient.patch(`/assignments/submissions/${submissionId}/feedback`, payload).then(unwrap),
  },

  bookings: {
    create: (payload) => apiClient.post('/bookings', payload).then(unwrap),
    student: () => apiClient.get('/bookings/student').then(unwrap),
    teacher: () => apiClient.get('/bookings/teacher').then(unwrap),
    accept: (id) => apiClient.patch(`/bookings/${id}/accept`).then(unwrap),
    reject: (id) => apiClient.patch(`/bookings/${id}/reject`).then(unwrap),
    complete: (id) => apiClient.patch(`/bookings/${id}/complete`).then(unwrap),
    cancel: (id) => apiClient.patch(`/bookings/${id}/cancel`).then(unwrap),
  },

  courses: {
    list: (query = '') => apiClient.get('/courses', { params: query ? { q: query } : {} }).then(unwrap),
    create: (payload) => apiClient.post('/courses', payload).then(unwrap),
    get: (id) => apiClient.get(`/courses/${id}`).then(unwrap),
    update: (id, payload) => apiClient.put(`/courses/${id}`, payload).then(unwrap),
    delete: (id) => apiClient.delete(`/courses/${id}`).then(unwrap),
    enroll: (id) => apiClient.post(`/courses/${id}/enroll`).then(unwrap),
    addLesson: (id, payload) => apiClient.post(`/courses/${id}/lessons`, payload).then(unwrap),
    addReview: (id, payload) => apiClient.post(`/courses/${id}/reviews`, payload).then(unwrap),
    myReviews: () => apiClient.get('/courses/reviews/me').then(unwrap),
  },

  documents: {
    list: () => apiClient.get('/documents').then(unwrap),
    upload: (payload) =>
      apiClient.post('/documents', payload, { headers: { 'Content-Type': 'multipart/form-data' } }).then(unwrap),
    delete: (id) => apiClient.delete(`/documents/${id}`).then(unwrap),
    summarize: (id) => apiClient.post(`/documents/${id}/summary`).then(unwrap),
  },

  notifications: {
    list: () => apiClient.get('/notifications').then(unwrap),
    create: (payload) => apiClient.post('/notifications', payload).then(unwrap),
    read: (id) => apiClient.patch(`/notifications/${id}/read`).then(unwrap),
    delete: (id) => apiClient.delete(`/notifications/${id}`).then(unwrap),
  },

  payments: {
    create: (payload) => apiClient.post('/payments', payload).then(unwrap),
    history: () => apiClient.get('/payments/history').then(unwrap),
    invoice: (id) => apiClient.get(`/payments/${id}/invoice`).then(unwrap),
    confirm: (id, payload) => apiClient.patch(`/payments/${id}/confirm`, payload).then(unwrap),
  },

  quizzes: {
    list: () => apiClient.get('/quizzes').then(unwrap),
    myResults: () => apiClient.get('/quizzes/results/me').then(unwrap),
    create: (payload) => apiClient.post('/quizzes', payload).then(unwrap),
    attempt: (id, payload) => apiClient.post(`/quizzes/${id}/attempt`, payload).then(unwrap),
    results: (payload) => apiClient.post('/quizzes/results', payload).then(unwrap),
  },

  studentProfiles: {
    list: () => apiClient.get('/student-profiles').then(unwrap),
    me: () => apiClient.get('/student-profiles/me').then(unwrap),
    create: (payload) => apiClient.post('/student-profiles', payload).then(unwrap),
    get: (id) => apiClient.get(`/student-profiles/${id}`).then(unwrap),
    update: (id, payload) => apiClient.put(`/student-profiles/${id}`, payload).then(unwrap),
    delete: (id) => apiClient.delete(`/student-profiles/${id}`).then(unwrap),
  },

  teacherProfiles: {
    list: () => apiClient.get('/teacher-profiles').then(unwrap),
    create: (payload) => apiClient.post('/teacher-profiles', payload).then(unwrap),
    get: (id) => apiClient.get(`/teacher-profiles/${id}`).then(unwrap),
    update: (id, payload) => apiClient.put(`/teacher-profiles/${id}`, payload).then(unwrap),
    delete: (id) => apiClient.delete(`/teacher-profiles/${id}`).then(unwrap),
  },

  uploads: {
    file: (payload) =>
      apiClient.post('/uploads', payload, { headers: { 'Content-Type': 'multipart/form-data' } }).then(unwrap),
  },
}

export default api
