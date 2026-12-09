import { redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router'

import { login, logout } from '@/api/auth'
import { ApiError } from '@/api/client'
import type { Role } from '@/api/types'

import { clearUser, getUser, homePath, requireRole, requireUser, safeRedirect, saveUser } from './session'

export type LoginErrors = {
  email?: string
  password?: string
  form?: string
}

export function appLoader({ request }: LoaderFunctionArgs) {
  return requireUser(request)
}

export function homeLoader({ request }: LoaderFunctionArgs) {
  return redirect(homePath(requireUser(request).role))
}

export function roleLoader(role: Role) {
  return ({ request }: LoaderFunctionArgs) => requireRole(request, role)
}

export function loginLoader() {
  const user = getUser()
  return user ? redirect(homePath(user.role)) : null
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const email = String(form.get('email') ?? '').trim()
  const password = String(form.get('password') ?? '')

  const errors: LoginErrors = {}
  if (!email) errors.email = 'Enter your email address.'
  if (!password) errors.password = 'Enter your password.'
  if (errors.email || errors.password) return { errors }

  try {
    const user = await login(email, password)
    saveUser(user)
    return redirect(safeRedirect(String(form.get('redirectTo') ?? ''), homePath(user.role)))
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    const message = error.status === 401 ? 'The email or password is incorrect.' : error.message
    return { errors: { form: message } satisfies LoginErrors }
  }
}

export async function logoutAction() {
  await logout().catch(() => undefined)
  clearUser()
  return redirect('/login')
}
