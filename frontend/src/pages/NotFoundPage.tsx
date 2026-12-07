import { Link } from 'react-router'

import { PageBody, PageHeader } from '@/components/layout/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" description="The page you are looking for does not exist." />
      <PageBody>
        <p className="text-paragraph-sm text-text-sub-600">
          Go back to the{' '}
          <Link to="/catalogue" className="text-primary-base underline underline-offset-2">
            catalogue
          </Link>
          .
        </p>
      </PageBody>
    </>
  )
}
