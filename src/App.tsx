import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const LogPage = lazy(() => import('@/pages/LogPage'))
const CalendarPage = lazy(() => import('@/pages/CalendarPage'))
const GoalsPage = lazy(() => import('@/pages/GoalsPage'))
const FocusPage = lazy(() => import('@/pages/FocusPage'))
const ReportPage = lazy(() => import('@/pages/ReportPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function Loading() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-6 h-6 border-2 border-warm-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function wrapPage(Page: React.ComponentType) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading />}>
        <Page />
      </Suspense>
    </ErrorBoundary>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: wrapPage(DashboardPage) },
      { path: 'log', element: wrapPage(LogPage) },
      { path: 'calendar', element: wrapPage(CalendarPage) },
      { path: 'goals', element: wrapPage(GoalsPage) },
      { path: 'focus', element: wrapPage(FocusPage) },
      { path: 'report', element: wrapPage(ReportPage) },
      { path: '*', element: wrapPage(NotFoundPage) },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
