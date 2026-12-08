import { RiArrowRightSLine } from '@remixicon/react'
import { useId } from 'react'
import { Link, NavLink } from 'react-router'

import avatarUrl from '@/assets/avatar-placeholder.png'
import logoUrl from '@/assets/logo-placeholder.svg'
import * as Avatar from '@/components/ui/avatar'
import { cn } from '@/utils/cn'

import { NAVIGATION, type NavItem, type Role } from './navigation'

type SidebarProps = {
  role: Role
  className?: string
  onNavigate?: () => void
}

export function Sidebar({ role, className, onNavigate }: SidebarProps) {
  const { sections, profile } = NAVIGATION[role]
  const [main, ...others] = sections

  return (
    <aside
      aria-label="Sidebar"
      className={cn(
        'flex h-dvh w-68 shrink-0 flex-col border-r border-stroke-soft-200 bg-bg-white-0',
        className,
      )}
    >
      {/* Header */}
      <div className="relative p-3">
        <div className="flex items-center gap-3 rounded-10 p-3">
          <img src={logoUrl} alt="" width={40} height={40} className="size-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-label-sm text-text-strong-950">Orbis</p>
            <p className="mt-1 text-paragraph-xs text-text-sub-600">School of Engineering</p>
          </div>
        </div>
        <div aria-hidden className="absolute inset-x-5 bottom-0 h-px bg-stroke-soft-200" />
      </div>

      {/* Content */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-5 pb-4">
        <NavGroup label={main.label} items={main.items} onNavigate={onNavigate} />
        <div className="flex flex-1 flex-col gap-1.5">
          {others.map((section) => (
            <NavGroup
              key={section.id}
              label={section.label}
              items={section.items}
              onNavigate={onNavigate}
            />
          ))}
          <p lang="fr" className="px-3 pt-2 text-paragraph-xs text-text-muted">
            Projet pédagogique : partenariats fictifs
          </p>
        </div>
      </div>

      {/* No login yet: the profile card switches between the student and admin demos. */}
      <div className="relative p-3">
        <div aria-hidden className="absolute inset-x-5 top-0 h-px bg-stroke-soft-200" />
        <Link
          to={profile.switchTo}
          onClick={onNavigate}
          aria-label={`${profile.name}, ${profile.caption}. ${profile.switchLabel}`}
          className="group flex items-center gap-3 rounded-10 p-3 transition-colors duration-200 hover:bg-bg-weak-50"
        >
          <Avatar.Root size="40" color="blue">
            <Avatar.Image src={avatarUrl} alt="" />
          </Avatar.Root>
          <span className="min-w-0 flex-1">
            <span className="block text-label-sm text-text-strong-950">{profile.name}</span>
            <span className="mt-1 block text-paragraph-xs text-text-sub-600">{profile.caption}</span>
          </span>
          <span className="flex size-6 items-center justify-center rounded-md text-text-sub-600 group-hover:text-text-strong-950">
            <RiArrowRightSLine aria-hidden className="size-5" />
          </span>
        </Link>
      </div>
    </aside>
  )
}

function NavGroup({
  label,
  items,
  onNavigate,
}: {
  label: string
  items: NavItem[]
  onNavigate?: () => void
}) {
  const labelId = useId()
  return (
    <nav aria-labelledby={labelId} className="flex flex-col gap-2">
      <h2 id={labelId} className="p-1 text-subheading-xs text-text-muted uppercase">
        {label}
      </h2>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-2 rounded-lg px-3 py-2 text-label-sm',
                  'transition-colors duration-200',
                  isActive
                    ? 'bg-bg-weak-50 text-text-strong-950'
                    : 'text-text-sub-600 hover:bg-bg-weak-50 hover:text-text-strong-950',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute top-2 -left-5 h-5 w-1 rounded-r bg-primary-base"
                    />
                  )}
                  <item.icon
                    aria-hidden
                    className={cn(
                      'size-5 shrink-0',
                      isActive ? 'text-primary-base' : 'text-text-sub-600 group-hover:text-text-strong-950',
                    )}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
