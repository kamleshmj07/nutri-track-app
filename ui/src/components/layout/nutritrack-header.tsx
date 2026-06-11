import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { currentUser } from '@clerk/nextjs/server';

const STREAK_DAYS = 5;

export default async function NutriTrackHeader() {
  const user = await currentUser();
  const firstName = user?.firstName ?? 'there';

  return (
    <header className='bg-background/80 sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b backdrop-blur-md md:h-14'>
      <div className='flex items-center gap-2 px-4'>
        <SidebarTrigger className='-ml-1 hidden md:flex' />
        <Separator orientation='vertical' className='mr-2 hidden h-4 md:block' />
        <span className='text-primary text-lg font-bold'>NutriTrack</span>
        <span className='text-muted-foreground ml-2 hidden text-sm md:inline'>
          Hi, {firstName}
        </span>
      </div>
      <div className='flex items-center gap-2 px-4'>
        <span className='text-sm font-semibold'>🔥 {STREAK_DAYS}</span>
      </div>
    </header>
  );
}
