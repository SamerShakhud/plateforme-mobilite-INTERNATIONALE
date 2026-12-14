import { createBrowserRouter, Navigate, redirect } from 'react-router'

import { appLoader, homeLoader, loginAction, loginLoader, logoutAction, roleLoader } from '@/auth/routes'
import { AppLayout } from '@/layouts/AppLayout'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'

export const router = createBrowserRouter([
  {
    path: 'login',
    loader: loginLoader,
    action: loginAction,
    lazy: () => import('@/pages/LoginPage').then((m) => ({ Component: m.LoginPage })),
  },
  { path: 'logout', action: logoutAction, loader: () => redirect('/') },
  {
    id: 'app',
    loader: appLoader,
    element: <AppLayout />,
    children: [
      {
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, loader: homeLoader },
          {
            loader: roleLoader('student'),
            children: [
              {
                path: 'catalogue',
                lazy: () => import('@/pages/CataloguePage').then((m) => ({ Component: m.CataloguePage })),
              },
              {
                path: 'destinations/:id',
                lazy: () => import('@/pages/DestinationPage').then((m) => ({ Component: m.DestinationPage })),
              },
              { path: 'wishes', lazy: () => import('@/pages/WishesPage').then((m) => ({ Component: m.WishesPage })) },
              { path: 'result', lazy: () => import('@/pages/ResultPage').then((m) => ({ Component: m.ResultPage })) },
              { path: 'accessibility', element: <PlaceholderPage title="Accessibility" /> },
              { path: 'help', element: <PlaceholderPage title="Help" /> },
            ],
          },
          {
            path: 'admin',
            loader: roleLoader('admin'),
            children: [
              { index: true, element: <Navigate to="/admin/rules" replace /> },
              {
                path: 'rules',
                lazy: () => import('@/pages/admin/RulesPage').then((m) => ({ Component: m.RulesPage })),
              },
              { path: 'criteria', element: <PlaceholderPage title="Criteria" /> },
              {
                path: 'simulations',
                lazy: () => import('@/pages/admin/SimulationsPage').then((m) => ({ Component: m.SimulationsPage })),
              },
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
    ],
  },
])
