import { RiErrorWarningFill, RiLockLine, RiMailLine } from '@remixicon/react'
import { useEffect, useRef, type ElementType, type Ref } from 'react'
import { Form, useActionData, useNavigation, useSearchParams } from 'react-router'

import logoUrl from '@/assets/logo-placeholder.svg'
import type { loginAction } from '@/auth/routes'
import * as Button from '@/components/ui/button'
import * as Input from '@/components/ui/input'
import { useDocumentTitle } from '@/hooks/use-document-title'

export function LoginPage() {
  useDocumentTitle('Sign in')
  const errors = useActionData<typeof loginAction>()?.errors
  const navigation = useNavigation()
  const [searchParams] = useSearchParams()
  const isSubmitting = navigation.state === 'submitting'
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (errors?.email) emailRef.current?.focus()
    else if (errors?.password) passwordRef.current?.focus()
  }, [errors])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-bg-weak-50 px-4 py-10">
      <div className="w-full max-w-100 rounded-20 bg-bg-white-0 p-8 shadow-regular-md ring-1 ring-stroke-soft-200">
        <img src={logoUrl} alt="" width={48} height={48} className="size-12" />
        <h1 className="mt-6 text-title-h5 text-text-strong-950">Sign in to Orbis</h1>
        <p className="mt-1 text-paragraph-sm text-text-sub-600">Use the account given by your school.</p>

        <div role="alert" className="empty:hidden mt-6">
          {errors?.form && (
            <p className="flex items-start gap-2 rounded-10 bg-error-lighter px-3 py-2.5 text-paragraph-sm text-error-dark">
              <RiErrorWarningFill aria-hidden className="mt-0.5 size-4 shrink-0" />
              {errors.form}
            </p>
          )}
        </div>

        <Form method="post" noValidate className="mt-6 flex flex-col gap-4">
          <input type="hidden" name="redirectTo" value={searchParams.get('redirectTo') ?? ''} />
          <Field
            id="email"
            label="Email"
            error={errors?.email}
            icon={RiMailLine}
            inputRef={emailRef}
            type="email"
            autoComplete="username"
            placeholder="name@school.edu"
          />
          <Field
            id="password"
            label="Password"
            error={errors?.password}
            icon={RiLockLine}
            inputRef={passwordRef}
            type="password"
            autoComplete="current-password"
          />
          <Button.Root type="submit" variant="primary" mode="filled" size="medium" disabled={isSubmitting} className="mt-2">
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button.Root>
        </Form>
      </div>

      <p lang="fr" className="text-paragraph-xs text-text-muted">
        Projet pédagogique : partenariats fictifs
      </p>
    </main>
  )
}

type FieldProps = {
  id: string
  label: string
  error?: string
  icon: ElementType
  inputRef: Ref<HTMLInputElement>
  type: string
  autoComplete: string
  placeholder?: string
}

function Field({ id, label, error, icon, inputRef, ...inputProps }: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-sm text-text-strong-950">
        {label}
      </label>
      <Input.Root hasError={Boolean(error)}>
        <Input.Wrapper>
          <Input.Icon as={icon} />
          <Input.Input
            ref={inputRef}
            id={id}
            name={id}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            {...inputProps}
          />
        </Input.Wrapper>
      </Input.Root>
      {error && (
        <p id={errorId} className="flex items-center gap-1 text-paragraph-xs text-error-base">
          <RiErrorWarningFill aria-hidden className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
