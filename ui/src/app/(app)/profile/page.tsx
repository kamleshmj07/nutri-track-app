import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'NutriTrack | Profile' };

const goals = [
  { label: 'Daily Calories', value: '2,000 kcal' },
  { label: 'Protein Goal', value: '150 g' },
  { label: 'Carb Goal', value: '225 g' },
  { label: 'Fat Goal', value: '67 g' },
  { label: 'Water Goal', value: '2.5 L' }
];

export default function ProfilePage() {
  return (
    <PageContainer pageTitle='Profile' pageDescription='Your goals and settings'>
      <div className='flex flex-col gap-4'>
        <Card>
          <CardHeader>
            <CardTitle>Daily Goals</CardTitle>
            <CardDescription>Your current nutrition targets</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            {goals.map((goal) => (
              <div
                key={goal.label}
                className='flex items-center justify-between rounded-lg border p-3'
              >
                <span className='text-muted-foreground text-sm'>{goal.label}</span>
                <span className='tabular-nums font-semibold'>{goal.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
