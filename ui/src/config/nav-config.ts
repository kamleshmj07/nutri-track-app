import { NavGroup } from '@/types';

export const navGroups: NavGroup[] = [
  {
    label: 'NutriTrack',
    items: [
      {
        title: 'Dashboard',
        url: '/dashboard',
        icon: 'dashboard',
        isActive: false,
        shortcut: ['d', 'd'],
        items: []
      },
      {
        title: 'Log Meal',
        url: '/log',
        icon: 'plusCircle',
        isActive: false,
        shortcut: ['l', 'l'],
        items: []
      },
      {
        title: 'History',
        url: '/history',
        icon: 'calendar',
        isActive: false,
        shortcut: ['h', 'h'],
        items: []
      },
      {
        title: 'Profile',
        url: '/profile',
        icon: 'user',
        isActive: false,
        shortcut: ['p', 'p'],
        items: []
      }
    ]
  }
];
