import { useEffect } from 'react'
import { isRouteErrorResponse, Link, useLocation, useRevalidator, useRouteError } from 'react-router'

import { ApiError } from '@/api/client'
import { clearUser, loginPath } from '@/auth/session'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Button from '@/components/ui/button'
import { NotFoundPage } from './NotFoundPage'

function errorStatus(error: unknown) {
  if (error instanceof ApiError) return error.status
  if (isRouteErrorResponse(error)) return error.status
  return undefined
}

function describe(status: number | undefined, error: unknown) {
  if (status === 401) return { title: 'Sign in required', description: 'Your session has ended. Sign in again to continue.' }
  if (status === 403) return { title: 'No access', description: 'Your account does not have access to this page.' }
  if (status === 0 && error instanceof ApiError) return { title: 'Server unreachable', description: error.message }
  return { title: 'Something went wrong', description: 'This page could not be loaded. Try again in a moment.' }
}

export function RouteErrorPage() {
  const error = useRouteError()
  const revalidator = useRevalidator()
  const { pathname, search } = useLocation()
  const status = errorStatus(error)
  const signedOut = status === 401

  useEffect(() => {
    if (signedOut) clearUser()
  }, [signedOut])

  if (status === 404) return <NotFoundPage />

  const { title, description } = describe(status, error)
  const canRetry = !signedOut && status !== 403

  return (
    <>
      <PageHeader title={title} description={description} />
      {signedOut && (
        <PageBody>
          <div>
            <Button.Root asChild variant="primary" mode="filled" size="medium">
              <Link to={loginPath(pathname + search)}>Sign in</Link>
            </Button.Root>
          </div>
        </PageBody>
      )}
      {canRetry && (
        <PageBody>
          <div>
            <Button.Root
              variant="neutral"
              mode="stroke"
              size="medium"
              disabled={revalidator.state === 'loading'}
              onClick={() => revalidator.revalidate()}
            >
              {revalidator.state === 'loading' ? 'Retrying…' : 'Try again'}
            </Button.Root>
          </div>
        </PageBody>
      )}
    </>
  )
}
