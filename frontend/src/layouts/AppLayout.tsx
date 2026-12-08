import * as Dialog from '@radix-ui/react-dialog'
import { RiCloseLine, RiMenuLine } from '@remixicon/react'
import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigation } from 'react-router'

import logoUrl from '@/assets/logo-placeholder.svg'
import { Sidebar } from '@/components/layout/Sidebar'
import type { Role } from '@/components/layout/navigation'
import * as CompactButton from '@/components/ui/compact-button'

const DESKTOP_QUERY = '(min-width: 64rem)'

export function AppLayout() {
  const { pathname } = useLocation()
  const navigation = useNavigation()
  const isLoading = navigation.state === 'loading'
  const role: Role = pathname.startsWith('/admin') ? 'admin' : 'student'
  const [drawerOpen, setDrawerOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const lastPathname = useRef(pathname)

  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    mainRef.current?.querySelector<HTMLElement>('h1')?.focus()
  }, [pathname])

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY)
    const onChange = () => {
      if (media.matches) setDrawerOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="flex min-h-dvh bg-bg-white-0">
      {isLoading && <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-primary-base" />}

      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-bg-white-0 px-3 py-2 text-label-sm text-text-strong-950 shadow-regular-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>

      <Sidebar role={role} className="sticky top-0 hidden lg:flex" />

      <div className="flex min-w-0 flex-1 flex-col">
        <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
          <div className="flex items-center gap-3 border-b border-stroke-soft-200 px-4 py-3 lg:hidden">
            <Dialog.Trigger asChild>
              <CompactButton.Root variant="ghost" size="large" aria-label="Open navigation">
                <CompactButton.Icon as={RiMenuLine} />
              </CompactButton.Root>
            </Dialog.Trigger>
            <img src={logoUrl} alt="" width={32} height={32} className="size-8" />
            <span className="text-label-sm text-text-strong-950">Orbis</span>
          </div>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-overlay lg:hidden" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-40 flex lg:hidden"
            >
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <Sidebar role={role} onNavigate={() => setDrawerOpen(false)} />
              <Dialog.Close asChild>
                <CompactButton.Root
                  variant="white"
                  size="large"
                  aria-label="Close navigation"
                  className="absolute top-4 -right-12"
                >
                  <CompactButton.Icon as={RiCloseLine} />
                </CompactButton.Root>
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        <main id="main" ref={mainRef} tabIndex={-1} aria-busy={isLoading} className="flex-1 outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
