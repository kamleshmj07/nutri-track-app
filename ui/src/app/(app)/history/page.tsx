import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'NutriTrack | History' };

const weekLog = [
  { date: 'Mon, Jun 9', calories: 1890, goal: 2000, status: 'under' as const },
  { date: 'Sun, Jun 8', calories: 2150, goal: 2000, status: 'over' as const },
  { date: 'Sat, Jun 7', calories: 1980, goal: 2000, status: 'under' as const },
  { date: 'Fri, Jun 6', calories: 2010, goal: 2000, status: 'over' as const },
  { date: 'Thu, Jun 5', calories: 1750, goal: 2000, status: 'under' as const },
  { date: 'Wed, Jun 4', calories: 2080, goal: 2000, status: 'over' as const },
  { date: 'Tue, Jun 3', calories: 1920, goal: 2000, status: 'under' as const }
];

export default function HistoryPage() {
  return (
    <PageContainer pageTitle='History' pageDescription='Your meal diary'>
      <div className='flex flex-col gap-4'>
        <Card>
          <CardHeader>
            <CardTitle>This Week</CardTitle>
            <CardDescription>June 3 – June 10, 2026</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            {weekLog.map((day) => (
              <div key={day.date} className='flex items-center gap-3'>
                <span className='text-muted-foreground w-28 shrink-0 text-sm'>{day.date}</span>
                <div className='bg-muted h-2 flex-1 overflow-hidden rounded-full'>
                  <div
                    className={`h-2 rounded-full ${day.status === 'over' ? 'bg-destructive' : 'bg-primary'}`}
                    style={{
                      width: `${Math.min(100, Math.round((day.calories / day.goal) * 100))}%`
                    }}
                  />
                </div>
                <span className='tabular-nums w-20 shrink-0 text-right text-sm font-medium'>
                  {day.calories} kcal
                </span>
                <Badge
                  variant={day.status === 'over' ? 'destructive' : 'outline'}
                  className='hidden shrink-0 sm:flex'
                >
                  {day.status === 'over' ? '+' : '-'}
                  {Math.abs(day.calories - day.goal)}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
