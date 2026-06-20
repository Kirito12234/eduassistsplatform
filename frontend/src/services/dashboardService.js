import apiClient from './apiClient.js'

const emptyDashboard = {
  overview: [
    {
      id: 'students',
      label: 'Active students',
      value: '0',
      change: 'No student records yet',
    },
    {
      id: 'sessions',
      label: 'Sessions this week',
      value: '0',
      change: 'No bookings yet',
    },
    {
      id: 'guardians',
      label: 'Notifications sent',
      value: '0',
      change: 'No notifications yet',
    },
    {
      id: 'outcomes',
      label: 'Revenue tracked',
      value: 'Rs. 0',
      change: 'Payments will appear after confirmation',
    },
  ],
  engagementTrend: [
    { day: 'Mon', sessions: 0, studyHours: 0 },
    { day: 'Tue', sessions: 0, studyHours: 0 },
    { day: 'Wed', sessions: 0, studyHours: 0 },
    { day: 'Thu', sessions: 0, studyHours: 0 },
    { day: 'Fri', sessions: 0, studyHours: 0 },
    { day: 'Sat', sessions: 0, studyHours: 0 },
    { day: 'Sun', sessions: 0, studyHours: 0 },
  ],
  upcomingSessions: [],
  tutors: [
    {
      name: 'No teacher profiles yet',
      specialty: 'Create a teacher profile from the API',
      rating: 'Pending',
      availability: '0 open slots',
      students: 0,
      focus: 'Teacher data will appear after profiles are saved in MongoDB.',
    },
  ],
  studentMilestones: [],
}

async function getDashboardSnapshot() {
  const response = await apiClient.get('/dashboard')

  return {
    ...emptyDashboard,
    ...response.data.data,
    overview: response.data.data?.overview?.length
      ? response.data.data.overview
      : emptyDashboard.overview,
    engagementTrend: response.data.data?.engagementTrend?.length
      ? response.data.data.engagementTrend
      : emptyDashboard.engagementTrend,
    upcomingSessions: response.data.data?.upcomingSessions ?? [],
    tutors: response.data.data?.tutors?.length
      ? response.data.data.tutors
      : emptyDashboard.tutors,
    studentMilestones: response.data.data?.studentMilestones ?? [],
  }
}

export { getDashboardSnapshot }
