import {
  RiBarChartBoxLine,
  RiCustomerServiceLine,
  RiEarthLine,
  RiEqualizerLine,
  RiFileList3Line,
  RiInformationLine,
  RiListCheck,
  RiListUnordered,
  RiPlayCircleLine,
  RiUserLine,
  type RemixiconComponentType,
} from '@remixicon/react'

export type Role = 'student' | 'admin'

export type NavItem = {
  label: string
  to: string
  icon: RemixiconComponentType
}

export type NavSection = {
  id: string
  label: string
  items: NavItem[]
}

export type DemoProfile = {
  name: string
  caption: string
  switchTo: string
  switchLabel: string
}

export const NAVIGATION: Record<Role, { sections: NavSection[]; profile: DemoProfile }> = {
  student: {
    sections: [
      {
        id: 'student',
        label: 'Student',
        items: [
          { label: 'Catalogue', to: '/catalogue', icon: RiEarthLine },
          { label: 'My wishes', to: '/wishes', icon: RiListCheck },
          { label: 'My result', to: '/result', icon: RiFileList3Line },
        ],
      },
      {
        id: 'others',
        label: 'Others',
        items: [
          { label: 'Accessibility', to: '/accessibility', icon: RiInformationLine },
          { label: 'Help', to: '/help', icon: RiCustomerServiceLine },
        ],
      },
    ],
    // Fake profile, no real student data.
    profile: {
      name: 'Léa Moreau',
      caption: 'Generated profile',
      switchTo: '/admin/rules',
      switchLabel: 'Switch to the admin demo',
    },
  },
  admin: {
    sections: [
      {
        id: 'admin',
        label: 'Administration',
        items: [
          { label: 'Rules', to: '/admin/rules', icon: RiEqualizerLine },
          { label: 'Criteria', to: '/admin/criteria', icon: RiListUnordered },
          { label: 'Simulations', to: '/admin/simulations', icon: RiPlayCircleLine },
          { label: 'Statistics', to: '/admin/statistics', icon: RiBarChartBoxLine },
          { label: 'Students', to: '/admin/students', icon: RiUserLine },
          { label: 'Destinations', to: '/admin/destinations', icon: RiEarthLine },
        ],
      },
      {
        id: 'others',
        label: 'Others',
        items: [
          { label: 'Accessibility', to: '/admin/accessibility', icon: RiInformationLine },
          { label: 'Help', to: '/admin/help', icon: RiCustomerServiceLine },
        ],
      },
    ],
    profile: {
      name: 'Admin',
      caption: 'Mobility office',
      switchTo: '/catalogue',
      switchLabel: 'Switch to the student demo',
    },
  },
}
