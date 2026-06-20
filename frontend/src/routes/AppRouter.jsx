import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import DashboardLayout from '../layouts/DashboardLayout.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import StudentDashboardLayout from '../layouts/StudentDashboardLayout.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import AccountSettingsPage from '../pages/AccountSettingsPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import SchedulePage from '../pages/SchedulePage.jsx'
import StudentsPage from '../pages/StudentsPage.jsx'
import TeacherCoursesPage from '../pages/TeacherCoursesPage.jsx'
import TeacherAiStudioPage from '../pages/TeacherAiStudioPage.jsx'
import AboutPage from '../pages/public/AboutPage.jsx'
import ContactPage from '../pages/public/ContactPage.jsx'
import CoursesPage from '../pages/public/CoursesPage.jsx'
import FeaturesPage from '../pages/public/FeaturesPage.jsx'
import HomePage from '../pages/public/HomePage.jsx'
import LoginPage from '../pages/public/LoginPage.jsx'
import PricingPage from '../pages/public/PricingPage.jsx'
import RegisterPage from '../pages/public/RegisterPage.jsx'
import TeachersPage from '../pages/public/TeachersPage.jsx'
import StudentOverviewPage from '../pages/student-dashboard/StudentOverviewPage.jsx'
import StudentSectionPage from '../pages/student-dashboard/StudentSectionPage.jsx'
import StudentCourseStudyPage from '../pages/student-dashboard/StudentCourseStudyPage.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'features',
        element: <FeaturesPage />,
      },
      {
        path: 'courses',
        element: <CoursesPage />,
      },
      {
        path: 'teachers',
        element: <TeachersPage />,
      },
      {
        path: 'pricing',
        element: <PricingPage />,
      },
      {
        path: 'contact',
        element: <ContactPage />,
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['teacher', 'admin']} />,
    children: [
      {
        path: '/dashboard',
        element: <DashboardLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'students',
            element: <StudentsPage />,
          },
          {
            path: 'schedule',
            element: <SchedulePage />,
          },
          {
            path: 'courses',
            element: <TeacherCoursesPage />,
          },
          {
            path: 'ai-studio',
            element: <TeacherAiStudioPage />,
          },
          {
            path: 'settings',
            element: <AccountSettingsPage />,
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['student']} />,
    children: [
      {
        path: '/student-dashboard',
        element: <StudentDashboardLayout />,
        children: [
          {
            index: true,
            element: <StudentOverviewPage />,
          },
          {
            path: 'find-courses',
            element: <StudentSectionPage sectionKey="find-courses" />,
          },
          {
            path: 'find-teachers',
            element: <StudentSectionPage sectionKey="find-teachers" />,
          },
          {
            path: 'my-courses',
            element: <StudentSectionPage sectionKey="my-courses" />,
          },
          {
            path: 'course/:id',
            element: <StudentCourseStudyPage />,
          },
          {
            path: 'my-bookings',
            element: <StudentSectionPage sectionKey="my-bookings" />,
          },
          {
            path: 'ai-assistant',
            element: <StudentSectionPage sectionKey="ai-assistant" />,
          },
          {
            path: 'ai-course-generator',
            element: <StudentSectionPage sectionKey="ai-course-generator" />,
          },
          {
            path: 'upload-materials',
            element: <StudentSectionPage sectionKey="upload-materials" />,
          },
          {
            path: 'quizzes',
            element: <StudentSectionPage sectionKey="quizzes" />,
          },
          {
            path: 'flashcards-summaries',
            element: <StudentSectionPage sectionKey="flashcards-summaries" />,
          },
          {
            path: 'analytics',
            element: <StudentSectionPage sectionKey="analytics" />,
          },
          {
            path: 'payments',
            element: <StudentSectionPage sectionKey="payments" />,
          },
          {
            path: 'reviews',
            element: <StudentSectionPage sectionKey="reviews" />,
          },
          {
            path: 'notifications',
            element: <StudentSectionPage sectionKey="notifications" />,
          },
          {
            path: 'profile-settings',
            element: <AccountSettingsPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

function AppRouter() {
  return <RouterProvider router={router} />
}

export default AppRouter
