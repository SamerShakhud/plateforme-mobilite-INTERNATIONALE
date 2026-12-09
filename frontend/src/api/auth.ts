import { api } from './client'
import type { User } from './types'

export async function login(email: string, password: string) {
  const { user } = await api.post<{ user: User }>('/auth/login', { email, password })
  return user
}

export function logout() {
  return api.post<{ message: string }>('/auth/logout')
}
