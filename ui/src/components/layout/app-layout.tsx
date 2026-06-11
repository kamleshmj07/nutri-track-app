import KBar from '@/components/kbar';
import AppSidebar from '@/components/layout/app-sidebar';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
import NutriTrackHeader from '@/components/layout/nutritrack-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { cookies } from 'next/headers';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value === 'true';

  return (
    <KBar>
      <SidebarProvider defaultOpen={defaultOpen}>
        <AppSidebar />
        <SidebarInset>
          <NutriTrackHeader />
          <main className='flex flex-1 flex-col pb-14 md:pb-0'>{children}</main>
        </SidebarInset>
        <BottomTabBar />
      </SidebarProvider>
    </KBar>
  );
}
