'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { title: 'Dashboard', href: '/dashboard', icon: 'dashboard' as const },
  { title: 'Log Meal', href: '/log', icon: 'plusCircle' as const, featured: true },
  { title: 'History', href: '/history', icon: 'calendar' as const },
  { title: 'Profile', href: '/profile', icon: 'user' as const }
];

export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav className='fixed bottom-0 left-0 right-0 z-50 flex h-14 items-center justify-around border-t bg-background md:hidden'>
      {tabs.map((tab) => {
        const Icon = Icons[tab.icon];
        const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');

        if (tab.featured) {
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-label={tab.title}
              className='-mt-4 flex flex-col items-center'
            >
              <div
                className={cn(
                  'flex h-14 w-14 items-center justify-center rounded-full shadow-md transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-primary/90 text-primary-foreground hover:bg-primary'
                )}
              >
                <Icon className='h-6 w-6' />
              </div>
            </Link>
          );
        }

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-label={tab.title}
            className={cn(
              'flex flex-col items-center gap-0.5 text-xs transition-colors',
              isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className='h-5 w-5' />
            <span>{tab.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
