import { createBrowserRouter, Navigate } from 'react-router'

import { AppLayout } from '@/layouts/AppLayout'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/catalogue" replace /> },

      // Student
      {
        path: 'catalogue',
        element: (
          <PlaceholderPage
            title="Explore destinations"
            description="Partner universities on 6 continents. Pick up to 5 ranked wishes before 15 March."
          />
        ),
      },
      { path: 'destinations/:id', element: <PlaceholderPage title="Destination" /> },
      { path: 'wishes', element: <PlaceholderPage title="My wishes" /> },
      { path: 'result', element: <PlaceholderPage title="My result" /> },
      { path: 'accessibility', element: <PlaceholderPage title="Accessibility" /> },
      { path: 'help', element: <PlaceholderPage title="Help" /> },

      // Admin
      {
        path: 'admin',
        children: [
          { index: true, element: <Navigate to="/admin/rules" replace /> },
          { path: 'rules', element: <PlaceholderPage title="Allocation rules" /> },
          { path: 'criteria', element: <PlaceholderPage title="Criteria" /> },
          { path: 'simulations', element: <PlaceholderPage title="Simulations" /> },
          { path: 'statistics', element: <PlaceholderPage title="Statistics" /> },
          { path: 'students', element: <PlaceholderPage title="Students" /> },
          { path: 'destinations', element: <PlaceholderPage title="Destinations" /> },
          { path: 'accessibility', element: <PlaceholderPage title="Accessibility" /> },
          { path: 'help', element: <PlaceholderPage title="Help" /> },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
