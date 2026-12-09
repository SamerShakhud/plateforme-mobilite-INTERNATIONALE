import { redirect } from 'react-router'

import type { Role, User } from '@/api/types'

const STORAGE_KEY = 'orbis.user'

export function getUser(): User | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return null
  try {
    const user = JSON.parse(stored) as User
    return user.role === 'student' || user.role === 'admin' ? user : null
  } catch {
    return null
  }
}

export function saveUser(user: User) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function clearUser() {
  localStorage.removeItem(STORAGE_KEY)
}

export function homePath(role: Role) {
  return role === 'admin' ? '/admin/rules' : '/catalogue'
}

export function loginPath(returnTo: string) {
  return `/login?redirectTo=${encodeURIComponent(returnTo)}`
}

export function safeRedirect(target: string | null, fallback: string) {
  if (!target || !target.startsWith('/') || target.startsWith('//') || target.startsWith('/\\')) return fallback
  return target
}

export function requireUser(request: Request) {
  const user = getUser()
  if (!user) {
    const { pathname, search } = new URL(request.url)
    throw redirect(loginPath(pathname + search))
  }
  return user
}

export function requireRole(request: Request, role: Role) {
  const user = requireUser(request)
  if (user.role !== role) throw redirect(homePath(user.role))
  return user
}
